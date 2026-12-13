// lib/rbacConstants.ts
export const RBAC_RESOURCES = [
  { id: 'product', label: 'Products & Inventory' },
  { id: 'warehouse', label: 'Warehouses & Stock' },
  { id: 'customer', label: 'Customers & CRM' },
  { id: 'supplier', label: 'Suppliers & Vendors' },
  { id: 'employee', label: 'Employees & HR' },
  { id: 'pos', label: 'Point of Sale' },
  { id: 'user', label: 'Team & Users' },
  { id: 'role', label: 'Roles & RBAC' },
  { id: 'audit', label: 'Audit Trail' },
] as const;

export const RBAC_ACTIONS = ['read', 'create', 'update', 'delete'] as const;

export type RbacResource = (typeof RBAC_RESOURCES)[number]['id'];
export type RbacAction = (typeof RBAC_ACTIONS)[number];
