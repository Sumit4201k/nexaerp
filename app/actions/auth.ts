// app/actions/auth.ts
'use server';

import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { setSessionCookie, clearSessionCookie } from '@/lib/session';
import { recordAuditLog } from '@/lib/audit';

export async function registerUser(formData: FormData) {
  const firstName = (formData.get('firstName') as string)?.trim();
  const lastName = (formData.get('lastName') as string)?.trim();
  const companyName = (formData.get('companyName') as string)?.trim();
  const email = (formData.get('email') as string)?.trim().toLowerCase();
  const password = formData.get('password') as string;

  if (!firstName || !lastName || !companyName || !email || !password) {
    return { error: 'All fields are required.' };
  }

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return { error: 'An account with this email already exists.' };
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const baseSlug = companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const slug = `${baseSlug}-${Date.now().toString().slice(-6)}`;

    const user = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        password: hashedPassword,
        organizations: {
          create: {
            roleInOrg: 'OWNER',
            organization: {
              create: {
                name: companyName,
                slug,
              },
            },
          },
        },
      },
      include: {
        organizations: {
          include: { organization: true },
        },
      },
    });

    await recordAuditLog({
      userId: user.id,
      action: 'CREATE',
      resource: 'Organization',
      resourceId: user.organizations[0]?.organizationId,
      details: { companyName, email },
    });

    return { success: true };
  } catch (error) {
    console.error('Registration error:', error);
    return { error: 'Failed to create account. Please try again.' };
  }
}

export async function loginUser(formData: FormData) {
  const email = (formData.get('email') as string)?.trim().toLowerCase();
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        organizations: {
          include: { organization: true },
          take: 1,
        },
      },
    });

    if (!user || !user.isActive) {
      return { error: 'Invalid email or password.' };
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return { error: 'Invalid email or password.' };
    }

    const membership = user.organizations[0];
    if (!membership) {
      return { error: 'No active organization found for this account.' };
    }

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: `${user.firstName} ${user.lastName}`,
      organizationId: membership.organizationId,
      organizationName: membership.organization.name,
      roleInOrg: membership.roleInOrg,
    });

    await recordAuditLog({
      userId: user.id,
      action: 'LOGIN',
      resource: 'Session',
      resourceId: user.id,
      details: { email: user.email },
    });

    return { success: true };
  } catch (error) {
    console.error('Login error:', error);
    return { error: 'Authentication failed. Please try again.' };
  }
}

export async function loginDemoUser() {
  try {
    const demoEmail = 'admin@acmecorp.com';
    let org = await prisma.organization.findUnique({ where: { slug: 'acme-corp' } });

    if (!org) {
      org = await prisma.organization.create({
        data: {
          name: 'Acme Corporation',
          slug: 'acme-corp',
          email: 'hello@acmecorp.com',
        },
      });
    }

    let user = await prisma.user.findUnique({
      where: { email: demoEmail },
      include: {
        organizations: {
          include: { organization: true },
          take: 1,
        },
      },
    });

    if (!user) {
      const hashedPassword = await bcrypt.hash('demo-password-123', 10);
      user = await prisma.user.create({
        data: {
          firstName: 'Workspace',
          lastName: 'Admin',
          email: demoEmail,
          password: hashedPassword,
          emailVerified: true,
          organizations: {
            create: {
              organizationId: org.id,
              roleInOrg: 'OWNER',
            },
          },
        },
        include: {
          organizations: {
            include: { organization: true },
            take: 1,
          },
        },
      });
    }

    const membership = user.organizations[0];
    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: `${user.firstName} ${user.lastName}`,
      organizationId: membership?.organizationId ?? org.id,
      organizationName: membership?.organization.name ?? org.name,
      roleInOrg: membership?.roleInOrg ?? 'OWNER',
    });

    await recordAuditLog({
      userId: user.id,
      action: 'LOGIN',
      resource: 'Session',
      resourceId: user.id,
      details: { mode: 'demo', email: user.email },
    });

    return { success: true };
  } catch (error) {
    console.error('Demo login error:', error);
    return { error: 'Could not initialize demo session.' };
  }
}

export async function logoutUser() {
  await clearSessionCookie();
  redirect('/login');
}
