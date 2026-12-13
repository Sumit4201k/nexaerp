// app/actions/erp.ts
'use server';

import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { recordAuditLog } from '@/lib/audit';
import { requirePermission } from '@/lib/rbac';
import { EmployeeStatus } from '@prisma/client';

// ======================
//  PRODUCTS
// ======================

export async function getProducts() {
  const session = await requirePermission('product', 'read');
  return prisma.product.findMany({
    where: { organizationId: session.organizationId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function createProduct(data: {
  name: string;
  sku: string;
  category: string;
  unit?: string;
  price: number;
  stockCount: number;
  reorderLevel?: number;
}) {
  const session = await requirePermission('product', 'create');
  const product = await prisma.product.create({
    data: {
      name: data.name.trim(),
      sku: data.sku.trim(),
      category: data.category.trim() || 'General',
      unit: data.unit?.trim() || 'pcs',
      price: Number(data.price) || 0,
      stockCount: Number(data.stockCount) || 0,
      reorderLevel: Number(data.reorderLevel) || 10,
      organizationId: session.organizationId,
    },
  });

  await recordAuditLog({
    userId: session.userId,
    action: 'CREATE',
    resource: 'Product',
    resourceId: product.id,
    details: { name: product.name, sku: product.sku, stockCount: product.stockCount },
  });

  return product;
}

export async function updateProduct(
  id: string,
  data: {
    name: string;
    sku: string;
    category: string;
    price: number;
    stockCount: number;
  }
) {
  const session = await requirePermission('product', 'update');
  const existing = await prisma.product.findFirst({
    where: { id, organizationId: session.organizationId },
  });
  if (!existing) throw new Error('Product not found');

  const updated = await prisma.product.update({
    where: { id },
    data: {
      name: data.name.trim(),
      sku: data.sku.trim(),
      category: data.category.trim(),
      price: Number(data.price) || 0,
      stockCount: Number(data.stockCount) || 0,
    },
  });

  await recordAuditLog({
    userId: session.userId,
    action: 'UPDATE',
    resource: 'Product',
    resourceId: updated.id,
    details: { name: updated.name, sku: updated.sku, stockCount: updated.stockCount },
  });

  return updated;
}

export async function deleteProduct(id: string) {
  const session = await requirePermission('product', 'delete');
  const existing = await prisma.product.findFirst({
    where: { id, organizationId: session.organizationId },
  });
  if (!existing) throw new Error('Product not found');

  await prisma.product.delete({ where: { id } });

  await recordAuditLog({
    userId: session.userId,
    action: 'DELETE',
    resource: 'Product',
    resourceId: id,
    details: { name: existing.name, sku: existing.sku },
  });

  return { success: true };
}

// ======================
//  CUSTOMERS
// ======================

export async function getCustomers() {
  const session = await requirePermission('customer', 'read');
  return prisma.customer.findMany({
    where: { organizationId: session.organizationId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function createCustomer(data: {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  creditLimit?: number;
}) {
  const session = await requirePermission('customer', 'create');
  const customer = await prisma.customer.create({
    data: {
      name: data.name.trim(),
      email: data.email?.trim() || null,
      phone: data.phone?.trim() || null,
      address: data.address?.trim() || null,
      creditLimit: Number(data.creditLimit) || 0,
      organizationId: session.organizationId,
    },
  });

  await recordAuditLog({
    userId: session.userId,
    action: 'CREATE',
    resource: 'Customer',
    resourceId: customer.id,
    details: { name: customer.name, email: customer.email },
  });

  return customer;
}

export async function updateCustomer(
  id: string,
  data: {
    name: string;
    email?: string;
    phone?: string;
    address?: string;
    creditLimit?: number;
  }
) {
  const session = await requirePermission('customer', 'update');
  const existing = await prisma.customer.findFirst({
    where: { id, organizationId: session.organizationId },
  });
  if (!existing) throw new Error('Customer not found');

  const updated = await prisma.customer.update({
    where: { id },
    data: {
      name: data.name.trim(),
      email: data.email?.trim() || null,
      phone: data.phone?.trim() || null,
      address: data.address?.trim() || null,
      creditLimit: Number(data.creditLimit) || 0,
    },
  });

  await recordAuditLog({
    userId: session.userId,
    action: 'UPDATE',
    resource: 'Customer',
    resourceId: updated.id,
    details: { name: updated.name },
  });

  return updated;
}

export async function deleteCustomer(id: string) {
  const session = await requirePermission('customer', 'delete');
  const existing = await prisma.customer.findFirst({
    where: { id, organizationId: session.organizationId },
  });
  if (!existing) throw new Error('Customer not found');

  await prisma.customer.delete({ where: { id } });

  await recordAuditLog({
    userId: session.userId,
    action: 'DELETE',
    resource: 'Customer',
    resourceId: id,
    details: { name: existing.name },
  });

  return { success: true };
}

// ======================
//  SUPPLIERS
// ======================

export async function getSuppliers() {
  const session = await requirePermission('supplier', 'read');
  return prisma.supplier.findMany({
    where: { organizationId: session.organizationId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function createSupplier(data: {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}) {
  const session = await requirePermission('supplier', 'create');
  const supplier = await prisma.supplier.create({
    data: {
      name: data.name.trim(),
      email: data.email?.trim() || null,
      phone: data.phone?.trim() || null,
      address: data.address?.trim() || null,
      organizationId: session.organizationId,
    },
  });

  await recordAuditLog({
    userId: session.userId,
    action: 'CREATE',
    resource: 'Supplier',
    resourceId: supplier.id,
    details: { name: supplier.name, email: supplier.email },
  });

  return supplier;
}

export async function updateSupplier(
  id: string,
  data: {
    name: string;
    email?: string;
    phone?: string;
    address?: string;
  }
) {
  const session = await requirePermission('supplier', 'update');
  const existing = await prisma.supplier.findFirst({
    where: { id, organizationId: session.organizationId },
  });
  if (!existing) throw new Error('Supplier not found');

  const updated = await prisma.supplier.update({
    where: { id },
    data: {
      name: data.name.trim(),
      email: data.email?.trim() || null,
      phone: data.phone?.trim() || null,
      address: data.address?.trim() || null,
    },
  });

  await recordAuditLog({
    userId: session.userId,
    action: 'UPDATE',
    resource: 'Supplier',
    resourceId: updated.id,
    details: { name: updated.name },
  });

  return updated;
}

export async function deleteSupplier(id: string) {
  const session = await requirePermission('supplier', 'delete');
  const existing = await prisma.supplier.findFirst({
    where: { id, organizationId: session.organizationId },
  });
  if (!existing) throw new Error('Supplier not found');

  await prisma.supplier.delete({ where: { id } });

  await recordAuditLog({
    userId: session.userId,
    action: 'DELETE',
    resource: 'Supplier',
    resourceId: id,
    details: { name: existing.name },
  });

  return { success: true };
}

// ======================
//  WAREHOUSES & STOCK
// ======================

export async function getWarehouses() {
  const session = await requirePermission('warehouse', 'read');
  const [warehouses, products] = await Promise.all([
    prisma.warehouse.findMany({
      where: { organizationId: session.organizationId },
      include: {
        stocks: {
          include: {
            product: { select: { id: true, name: true, sku: true } },
          },
        },
      },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    }),
    prisma.product.findMany({
      where: { organizationId: session.organizationId },
      select: { id: true, name: true, sku: true, stockCount: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  return { warehouses, products };
}

export async function createWarehouse(data: {
  name: string;
  location?: string;
  isDefault?: boolean;
}) {
  const session = await requirePermission('warehouse', 'create');
  const warehouse = await prisma.warehouse.create({
    data: {
      name: data.name.trim(),
      location: data.location?.trim() || null,
      isDefault: Boolean(data.isDefault),
      organizationId: session.organizationId,
    },
  });

  await recordAuditLog({
    userId: session.userId,
    action: 'CREATE',
    resource: 'Warehouse',
    resourceId: warehouse.id,
    details: { name: warehouse.name, location: warehouse.location },
  });

  return warehouse;
}

export async function deleteWarehouse(id: string) {
  const session = await requirePermission('warehouse', 'delete');
  const existing = await prisma.warehouse.findFirst({
    where: { id, organizationId: session.organizationId },
  });
  if (!existing) throw new Error('Warehouse not found');

  await prisma.warehouse.delete({ where: { id } });

  await recordAuditLog({
    userId: session.userId,
    action: 'DELETE',
    resource: 'Warehouse',
    resourceId: id,
    details: { name: existing.name },
  });

  return { success: true };
}

export async function setWarehouseStock(data: {
  warehouseId: string;
  productId: string;
  quantity: number;
}) {
  const session = await requirePermission('warehouse', 'update');
  const qty = Math.max(0, Math.floor(Number(data.quantity) || 0));

  const [wh, prod] = await Promise.all([
    prisma.warehouse.findFirst({ where: { id: data.warehouseId, organizationId: session.organizationId } }),
    prisma.product.findFirst({ where: { id: data.productId, organizationId: session.organizationId } }),
  ]);
  if (!wh || !prod) throw new Error('Warehouse or product not found');

  await prisma.warehouseStock.upsert({
    where: {
      warehouseId_productId: {
        warehouseId: data.warehouseId,
        productId: data.productId,
      },
    },
    update: { quantity: qty },
    create: {
      warehouseId: data.warehouseId,
      productId: data.productId,
      quantity: qty,
    },
  });

  await recordAuditLog({
    userId: session.userId,
    action: 'UPDATE',
    resource: 'WarehouseStock',
    resourceId: `${wh.name}:${prod.sku}`,
    details: { warehouse: wh.name, sku: prod.sku, quantity: qty },
  });

  return { success: true };
}

// ======================
//  EMPLOYEES
// ======================

export async function getEmployees() {
  const session = await requirePermission('employee', 'read');
  return prisma.employee.findMany({
    where: { organizationId: session.organizationId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function createEmployee(data: {
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  designation: string;
  salary?: number;
  status?: EmployeeStatus;
}) {
  const session = await requirePermission('employee', 'create');
  const employee = await prisma.employee.create({
    data: {
      employeeCode: data.employeeCode.trim(),
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email.trim().toLowerCase(),
      department: data.department.trim(),
      designation: data.designation.trim(),
      salary: data.salary ? Number(data.salary) : null,
      status: data.status ?? EmployeeStatus.ACTIVE,
      organizationId: session.organizationId,
    },
  });

  await recordAuditLog({
    userId: session.userId,
    action: 'CREATE',
    resource: 'Employee',
    resourceId: employee.id,
    details: { employeeCode: employee.employeeCode, name: `${employee.firstName} ${employee.lastName}` },
  });

  return employee;
}

export async function updateEmployee(
  id: string,
  data: {
    firstName: string;
    lastName: string;
    email: string;
    department: string;
    designation: string;
    status: EmployeeStatus;
  }
) {
  const session = await requirePermission('employee', 'update');
  const existing = await prisma.employee.findFirst({
    where: { id, organizationId: session.organizationId },
  });
  if (!existing) throw new Error('Employee not found');

  const updated = await prisma.employee.update({
    where: { id },
    data: {
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email.trim().toLowerCase(),
      department: data.department.trim(),
      designation: data.designation.trim(),
      status: data.status,
    },
  });

  await recordAuditLog({
    userId: session.userId,
    action: 'UPDATE',
    resource: 'Employee',
    resourceId: updated.id,
    details: { employeeCode: updated.employeeCode, status: updated.status },
  });

  return updated;
}

export async function deleteEmployee(id: string) {
  const session = await requirePermission('employee', 'delete');
  const existing = await prisma.employee.findFirst({
    where: { id, organizationId: session.organizationId },
  });
  if (!existing) throw new Error('Employee not found');

  await prisma.employee.delete({ where: { id } });

  await recordAuditLog({
    userId: session.userId,
    action: 'DELETE',
    resource: 'Employee',
    resourceId: id,
    details: { employeeCode: existing.employeeCode },
  });

  return { success: true };
}

// ======================
//  LIVE POS CHECKOUT
// ======================

export async function completePosSale(data: {
  items: { productId: string; qty: number }[];
  paymentMethod: 'cash' | 'card' | 'digital';
  discountPercent: number;
  customerName: string;
}) {
  const session = await requirePermission('pos', 'create');
  if (!data.items.length) throw new Error('Cart is empty.');

  const receiptId = `POS-${Date.now().toString().slice(-6)}`;

  const result = await prisma.$transaction(async (tx) => {
    let subtotal = 0;
    const lineItems: { name: string; sku: string; qty: number; price: number }[] = [];

    for (const item of data.items) {
      const product = await tx.product.findFirst({
        where: { id: item.productId, organizationId: session.organizationId },
      });
      if (!product) throw new Error('Product not found in catalog.');
      if (product.stockCount < item.qty) {
        throw new Error(`Insufficient stock for ${product.name} (${product.stockCount} available).`);
      }

      await tx.product.update({
        where: { id: product.id },
        data: { stockCount: { decrement: item.qty } },
      });

      subtotal += product.price * item.qty;
      lineItems.push({
        name: product.name,
        sku: product.sku,
        qty: item.qty,
        price: product.price,
      });
    }

    const discount = subtotal * (Math.max(0, Math.min(100, data.discountPercent)) / 100);
    const total = Number((subtotal - discount).toFixed(2));

    await tx.auditLog.create({
      data: {
        userId: session.userId,
        action: 'CREATE',
        resource: 'PosSale',
        resourceId: receiptId,
        details: {
          customer: data.customerName,
          paymentMethod: data.paymentMethod,
          total,
          itemCount: lineItems.reduce((s, i) => s + i.qty, 0),
        },
      },
    });

    return { receiptId, total, subtotal, discount, lineItems };
  });

  return result;
}

// ======================
//  AUDIT LOGS & SUMMARY
// ======================

export async function getAuditLogs(limit = 50) {
  await requirePermission('audit', 'read');
  return prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

export async function getDashboardSummary() {
  const session = await getSession();
  if (!session) throw new Error('Unauthorized');
  const orgId = session.organizationId;

  const [productCount, customerCount, employeeCount, warehouseCount, products, recentLogs] =
    await Promise.all([
      prisma.product.count({ where: { organizationId: orgId } }),
      prisma.customer.count({ where: { organizationId: orgId } }),
      prisma.employee.count({ where: { organizationId: orgId } }),
      prisma.warehouse.count({ where: { organizationId: orgId } }),
      prisma.product.findMany({
        where: { organizationId: orgId },
        select: { price: true, stockCount: true, reorderLevel: true },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
      }),
    ]);

  const totalInventoryValue = products.reduce(
    (sum, p) => sum + p.price * p.stockCount,
    0
  );
  const lowStockCount = products.filter((p) => p.stockCount <= p.reorderLevel).length;
  const totalUnits = products.reduce((sum, p) => sum + p.stockCount, 0);

  return {
    organizationName: session.organizationName,
    productCount,
    customerCount,
    employeeCount,
    warehouseCount,
    totalInventoryValue,
    lowStockCount,
    totalUnits,
    recentLogs: recentLogs.map((l) => ({
      id: l.id,
      action: l.action,
      resource: l.resource,
      resourceId: l.resourceId,
      createdAt: l.createdAt.toISOString(),
    })),
  };
}
