// app/actions/rbac.ts
'use server';

import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { MembershipRole } from '@prisma/client';
import { requirePermission } from '@/lib/rbac';
import { RBAC_RESOURCES, RBAC_ACTIONS } from '@/lib/rbacConstants';
import { recordAuditLog } from '@/lib/audit';

async function ensurePermissionCatalog() {
  const existing = await prisma.permission.findMany();
  const existingSet = new Set(existing.map((p) => `${p.resource}:${p.action}`));

  const toCreate: { resource: string; action: string; description: string }[] = [];
  for (const res of RBAC_RESOURCES) {
    for (const act of RBAC_ACTIONS) {
      if (!existingSet.has(`${res.id}:${act}`)) {
        toCreate.push({
          resource: res.id,
          action: act,
          description: `${act} ${res.label}`,
        });
      }
    }
  }

  if (toCreate.length > 0) {
    await prisma.permission.createMany({
      data: toCreate,
      skipDuplicates: true,
    });
  }
}

export async function getRolesWithPermissions() {
  await requirePermission('role', 'read');
  await ensurePermissionCatalog();

  const [roles, allPermissions] = await Promise.all([
    prisma.role.findMany({
      include: {
        permissions: { include: { permission: true } },
        _count: { select: { organizationUsers: true } },
      },
      orderBy: [{ isSystem: 'desc' }, { name: 'asc' }],
    }),
    prisma.permission.findMany({
      orderBy: [{ resource: 'asc' }, { action: 'asc' }],
    }),
  ]);

  return {
    roles: roles.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      isSystem: r.isSystem,
      memberCount: r._count.organizationUsers,
      permissionKeys: r.permissions.map((rp) => `${rp.permission.resource}:${rp.permission.action}`),
    })),
    allPermissions,
  };
}

export async function createRole(data: {
  name: string;
  description?: string;
  permissionKeys: string[];
}) {
  const session = await requirePermission('role', 'create');
  await ensurePermissionCatalog();

  const allPerms = await prisma.permission.findMany();
  const keyToId = new Map(allPerms.map((p) => [`${p.resource}:${p.action}`, p.id]));
  const permIds = data.permissionKeys
    .map((k) => keyToId.get(k))
    .filter((id): id is string => Boolean(id));

  const role = await prisma.role.create({
    data: {
      name: data.name.trim(),
      description: data.description?.trim() || null,
      isSystem: false,
      permissions: {
        create: permIds.map((permissionId) => ({ permissionId })),
      },
    },
  });

  await recordAuditLog({
    userId: session.userId,
    action: 'CREATE',
    resource: 'Role',
    resourceId: role.id,
    details: { name: role.name, permissions: data.permissionKeys.length },
  });

  return role;
}

export async function updateRolePermissions(roleId: string, permissionKeys: string[]) {
  const session = await requirePermission('role', 'update');
  await ensurePermissionCatalog();

  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) throw new Error('Role not found');
  if (role.name === 'Super Admin') {
    throw new Error('Super Admin role permissions cannot be restricted.');
  }

  const allPerms = await prisma.permission.findMany();
  const keyToId = new Map(allPerms.map((p) => [`${p.resource}:${p.action}`, p.id]));
  const permIds = permissionKeys
    .map((k) => keyToId.get(k))
    .filter((id): id is string => Boolean(id));

  await prisma.$transaction([
    prisma.rolePermission.deleteMany({ where: { roleId } }),
    prisma.rolePermission.createMany({
      data: permIds.map((permissionId) => ({ roleId, permissionId })),
    }),
  ]);

  await recordAuditLog({
    userId: session.userId,
    action: 'UPDATE',
    resource: 'Role',
    resourceId: roleId,
    details: { name: role.name, permissions: permissionKeys },
  });

  return { success: true };
}

export async function deleteRole(roleId: string) {
  const session = await requirePermission('role', 'delete');
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) throw new Error('Role not found');
  if (role.isSystem) throw new Error('System roles cannot be deleted.');

  await prisma.role.delete({ where: { id: roleId } });

  await recordAuditLog({
    userId: session.userId,
    action: 'DELETE',
    resource: 'Role',
    resourceId: roleId,
    details: { name: role.name },
  });

  return { success: true };
}

// ======================
//  ORGANIZATION USERS
// ======================

export async function getOrganizationMembers() {
  const session = await requirePermission('user', 'read');

  const [members, roles] = await Promise.all([
    prisma.organizationUser.findMany({
      where: { organizationId: session.organizationId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            isActive: true,
            createdAt: true,
          },
        },
        role: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.role.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  return {
    currentUserId: session.userId,
    members: members.map((m) => ({
      membershipId: m.id,
      userId: m.user.id,
      firstName: m.user.firstName,
      lastName: m.user.lastName,
      email: m.user.email,
      isActive: m.user.isActive,
      roleInOrg: m.roleInOrg,
      roleId: m.roleId,
      roleName: m.role?.name ?? null,
    })),
    roles,
  };
}

export async function inviteOrganizationMember(data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  roleInOrg: MembershipRole;
  roleId?: string | null;
}) {
  const session = await requirePermission('user', 'create');
  const email = data.email.trim().toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new Error('A user with this email already exists.');
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const user = await prisma.user.create({
    data: {
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email,
      password: hashedPassword,
      emailVerified: true,
      organizations: {
        create: {
          organizationId: session.organizationId,
          roleInOrg: data.roleInOrg,
          roleId: data.roleId || null,
        },
      },
    },
  });

  await recordAuditLog({
    userId: session.userId,
    action: 'CREATE',
    resource: 'User',
    resourceId: user.id,
    details: { email, roleInOrg: data.roleInOrg, roleId: data.roleId || null },
  });

  return { success: true };
}

export async function assignMemberRole(data: {
  membershipId: string;
  roleInOrg: MembershipRole;
  roleId: string | null;
}) {
  const session = await requirePermission('user', 'update');

  const membership = await prisma.organizationUser.findFirst({
    where: { id: data.membershipId, organizationId: session.organizationId },
    include: { user: true },
  });
  if (!membership) throw new Error('Member not found.');

  await prisma.organizationUser.update({
    where: { id: data.membershipId },
    data: {
      roleInOrg: data.roleInOrg,
      roleId: data.roleId || null,
    },
  });

  await recordAuditLog({
    userId: session.userId,
    action: 'UPDATE',
    resource: 'User',
    resourceId: membership.userId,
    details: {
      email: membership.user.email,
      roleInOrg: data.roleInOrg,
      roleId: data.roleId,
    },
  });

  return { success: true };
}

export async function toggleMemberStatus(userId: string) {
  const session = await requirePermission('user', 'update');
  if (userId === session.userId) {
    throw new Error('You cannot deactivate your own account.');
  }

  const membership = await prisma.organizationUser.findFirst({
    where: { userId, organizationId: session.organizationId },
    include: { user: true },
  });
  if (!membership) throw new Error('User not found in organization.');

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { isActive: !membership.user.isActive },
  });

  await recordAuditLog({
    userId: session.userId,
    action: 'UPDATE',
    resource: 'User',
    resourceId: userId,
    details: { email: updated.email, isActive: updated.isActive },
  });

  return { isActive: updated.isActive };
}
