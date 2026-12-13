// lib/rbac.ts
import prisma from '@/lib/prisma';
import { getSession, SessionPayload } from '@/lib/session';
import type { RbacResource, RbacAction } from '@/lib/rbacConstants';

export async function getUserPermissions(session: SessionPayload): Promise<string[]> {
  const membership = await prisma.organizationUser.findUnique({
    where: {
      organizationId_userId: {
        organizationId: session.organizationId,
        userId: session.userId,
      },
    },
    include: {
      role: {
        include: {
          permissions: {
            include: { permission: true },
          },
        },
      },
    },
  });

  if (!membership) return [];

  if (membership.roleInOrg === 'OWNER' || membership.role?.name === 'Super Admin') {
    return ['*:*'];
  }

  if (membership.role) {
    return membership.role.permissions.map(
      (rp) => `${rp.permission.resource}:${rp.permission.action}`
    );
  }

  // Fallback defaults based on MembershipRole
  switch (membership.roleInOrg) {
    case 'ADMIN':
      return ['*:*'];
    case 'MANAGER':
      return [
        'product:read', 'product:create', 'product:update',
        'warehouse:read', 'warehouse:create', 'warehouse:update',
        'customer:read', 'customer:create', 'customer:update',
        'supplier:read', 'supplier:create', 'supplier:update',
        'employee:read', 'employee:create', 'employee:update',
        'pos:read', 'pos:create',
        'audit:read',
      ];
    case 'MEMBER':
      return [
        'product:read', 'product:create',
        'warehouse:read',
        'customer:read', 'customer:create',
        'supplier:read',
        'pos:read', 'pos:create',
      ];
    case 'VIEWER':
    default:
      return [
        'product:read',
        'warehouse:read',
        'customer:read',
        'supplier:read',
        'employee:read',
        'audit:read',
      ];
  }
}

export function canPerform(permissions: string[], resource: string, action: string): boolean {
  if (permissions.includes('*:*')) return true;
  if (permissions.includes(`${resource}:*`)) return true;
  return permissions.includes(`${resource}:${action}`);
}

export async function requirePermission(resource: RbacResource, action: RbacAction) {
  const session = await getSession();
  if (!session) {
    throw new Error('Unauthorized: please sign in.');
  }

  const permissions = await getUserPermissions(session);
  if (!canPerform(permissions, resource, action)) {
    throw new Error(`Permission denied: missing "${resource}:${action}" capability.`);
  }

  return session;
}
