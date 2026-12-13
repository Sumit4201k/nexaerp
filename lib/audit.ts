// lib/audit.ts
import prisma from '@/lib/prisma';

interface AuditInput {
  userId?: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT';
  resource: string;
  resourceId?: string;
  details?: Record<string, unknown>;
}

export async function recordAuditLog(input: AuditInput) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: input.userId ?? null,
        action: input.action,
        resource: input.resource,
        resourceId: input.resourceId ?? null,
        details: input.details ? (input.details as object) : undefined,
      },
    });
  } catch (err) {
    // Audit logging should not crash the primary mutation if DB log fails
    console.error('AuditLog write error:', err);
  }
}
