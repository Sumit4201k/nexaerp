// lib/businessModules.ts
export type BusinessCategoryId = 
  | 'all'
  | 'wholesale'
  | 'retail'
  | 'manufacturing'
  | 'services'
  | 'restaurant'
  | 'healthcare'
  | 'construction';

export interface BusinessCategory {
  id: BusinessCategoryId;
  name: string;
  tagline: string;
  description: string;
  iconName: string;
  color: string;
  badgeBg: string;
  allowedModuleIds: string[];
}

export interface ERPModule {
  id: string;
  label: string;
  shortDesc: string;
  href: string;
  iconName: string;
  group: 'Core & Ops' | 'Supply & Trade' | 'Production & Delivery' | 'People & Finance' | 'Administration';
  badge?: string;
}

export const ERP_MODULES: ERPModule[] = [
  // Core & Executive
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortDesc: 'Executive KPIs, real-time metrics & activity feeds',
    href: '/dashboard',
    iconName: 'Home',
    group: 'Core & Ops',
  },
  {
    id: 'pos',
    label: 'Point of Sale (POS)',
    shortDesc: 'High-speed touch retail register, barcode scanning & instant receipts',
    href: '/dashboard/pos',
    iconName: 'Store',
    group: 'Core & Ops',
    badge: 'Fast Register',
  },
  {
    id: 'sales',
    label: 'Sales & Invoicing',
    shortDesc: 'B2B orders, customer quotations & commercial invoices',
    href: '/dashboard/sales',
    iconName: 'ShoppingCart',
    group: 'Core & Ops',
  },
  {
    id: 'customers',
    label: 'Customers & CRM',
    shortDesc: 'Customer directory, credit limits & deal pipeline',
    href: '/dashboard/customers',
    iconName: 'Briefcase',
    group: 'Core & Ops',
  },

  // Supply & Trade
  {
    id: 'products',
    label: 'Inventory & Items',
    shortDesc: 'Stock tracking, SKUs, reorder thresholds & variants',
    href: '/dashboard/products',
    iconName: 'Package',
    group: 'Supply & Trade',
  },
  {
    id: 'warehouses',
    label: 'Warehouses',
    shortDesc: 'Multi-location storage, bin allocation & stock transfers',
    href: '/dashboard/warehouses',
    iconName: 'Building2',
    group: 'Supply & Trade',
  },
  {
    id: 'procurement',
    label: 'Procurement & POs',
    shortDesc: 'Vendor purchase orders, requisitions & 3-way matching',
    href: '/dashboard/procurement',
    iconName: 'ClipboardList',
    group: 'Supply & Trade',
    badge: 'Purchase',
  },
  {
    id: 'suppliers',
    label: 'Suppliers & Vendors',
    shortDesc: 'Vendor profiles, supply agreements & payment terms',
    href: '/dashboard/suppliers',
    iconName: 'Truck',
    group: 'Supply & Trade',
  },

  // Production & Delivery
  {
    id: 'manufacturing',
    label: 'Manufacturing & BOM',
    shortDesc: 'Bill of materials, work orders & shop floor production runs',
    href: '/dashboard/manufacturing',
    iconName: 'Factory',
    group: 'Production & Delivery',
    badge: 'Production',
  },
  {
    id: 'logistics',
    label: 'Logistics & Fleet',
    shortDesc: 'Shipment dispatches, driver routes & delivery tracking',
    href: '/dashboard/logistics',
    iconName: 'Navigation',
    group: 'Production & Delivery',
  },
  {
    id: 'projects',
    label: 'Projects & Tasks',
    shortDesc: 'Client milestones, Kanban tasks & billable project costing',
    href: '/dashboard/projects',
    iconName: 'FolderKanban',
    group: 'Production & Delivery',
  },
  {
    id: 'quality',
    label: 'Quality & Maintenance',
    shortDesc: 'Asset inspections, equipment maintenance & QA audits',
    href: '/dashboard/quality',
    iconName: 'ShieldCheck',
    group: 'Production & Delivery',
  },

  // People & Finance
  {
    id: 'accounting',
    label: 'Finance & Ledger',
    shortDesc: 'General ledger, journal vouchers, chart of accounts & balance sheet',
    href: '/dashboard/accounting',
    iconName: 'Calculator',
    group: 'People & Finance',
    badge: 'GAAP/IFRS',
  },
  {
    id: 'employees',
    label: 'Employees & HR',
    shortDesc: 'Staff master records, departments, designations & attendance',
    href: '/dashboard/employees',
    iconName: 'Users',
    group: 'People & Finance',
  },
  {
    id: 'payroll',
    label: 'Payroll & Salary',
    shortDesc: 'Monthly pay runs, tax withholdings, allowances & payslips',
    href: '/dashboard/payroll',
    iconName: 'Wallet',
    group: 'People & Finance',
  },
  {
    id: 'reports',
    label: 'Reports & Analytics',
    shortDesc: 'Executive financial P&L, sales analytics & inventory audits',
    href: '/dashboard/reports',
    iconName: 'BarChart3',
    group: 'People & Finance',
  },

  // Administration & Governance
  {
    id: 'users',
    label: 'System Users',
    shortDesc: 'ERP logins, profile credentials & multi-factor access',
    href: '/dashboard/users',
    iconName: 'UserCog',
    group: 'Administration',
  },
  {
    id: 'roles',
    label: 'Roles & RBAC',
    shortDesc: 'Fine-grained permissions matrix & departmental roles',
    href: '/dashboard/roles',
    iconName: 'Key',
    group: 'Administration',
  },
  {
    id: 'audit',
    label: 'Audit Trail',
    shortDesc: 'Immutable chronological ledger of all user operations',
    href: '/dashboard/audit',
    iconName: 'History',
    group: 'Administration',
  },
  {
    id: 'settings',
    label: 'Settings & Modules',
    shortDesc: 'Industry preset switcher, module activations & company preferences',
    href: '/dashboard/settings',
    iconName: 'Settings',
    group: 'Administration',
  },
];

export const BUSINESS_CATEGORIES: BusinessCategory[] = [
  {
    id: 'all',
    name: 'Enterprise Master (All Modules)',
    tagline: 'Complete 360° Enterprise Suite',
    description: 'Enables every single module across operations, manufacturing, retail, finance, HR, and supply chain without restrictions.',
    iconName: 'Layers',
    color: 'from-violet-500 to-fuchsia-500',
    badgeBg: 'bg-violet-500/10 text-violet-300 border-violet-500/20',
    allowedModuleIds: ERP_MODULES.map(m => m.id),
  },
  {
    id: 'wholesale',
    name: 'Wholesale & Distribution',
    tagline: 'B2B Logistics & High-Volume Trading',
    description: 'Tailored for distributors, importers, and warehouses. Focuses on bulk inventory, POs, multi-warehouse routing, logistics dispatches, and credit sales.',
    iconName: 'Truck',
    color: 'from-blue-500 to-cyan-500',
    badgeBg: 'bg-blue-500/10 text-blue-300 border-blue-500/20',
    allowedModuleIds: [
      'dashboard',
      'products',
      'warehouses',
      'procurement',
      'sales',
      'customers',
      'suppliers',
      'logistics',
      'accounting',
      'reports',
      'users',
      'settings',
    ],
  },
  {
    id: 'retail',
    name: 'Retail & Supermarket (POS)',
    tagline: 'High-Velocity Storefront & Cashier',
    description: 'Optimized for physical shops, supermarkets, and multi-lane retail counters with high-speed POS, inventory replenishment, and customer receipts.',
    iconName: 'Store',
    color: 'from-emerald-500 to-teal-500',
    badgeBg: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
    allowedModuleIds: [
      'dashboard',
      'pos',
      'products',
      'sales',
      'customers',
      'procurement',
      'warehouses',
      'accounting',
      'reports',
      'employees',
      'settings',
    ],
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing & Industrial',
    tagline: 'Factory, Shop Floor & BOM Operations',
    description: 'Engineered for factories and production facilities. Manages Bills of Materials (BOM), work orders, raw inventory consumption, and QA inspections.',
    iconName: 'Factory',
    color: 'from-amber-500 to-orange-500',
    badgeBg: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
    allowedModuleIds: [
      'dashboard',
      'manufacturing',
      'products',
      'procurement',
      'quality',
      'warehouses',
      'suppliers',
      'accounting',
      'employees',
      'reports',
      'settings',
    ],
  },
  {
    id: 'services',
    name: 'Professional Services & IT Agency',
    tagline: 'Project Billing, Retainers & Staff Time',
    description: 'Tailored for consulting, law firms, software agencies, and architectural studios. Automatically hides physical warehouses and manufacturing!',
    iconName: 'Briefcase',
    color: 'from-indigo-500 to-violet-500',
    badgeBg: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20',
    allowedModuleIds: [
      'dashboard',
      'projects',
      'sales',
      'customers',
      'employees',
      'payroll',
      'accounting',
      'reports',
      'users',
      'settings',
    ],
  },
  {
    id: 'restaurant',
    name: 'Restaurant, Cafe & Hospitality',
    tagline: 'Table/Counter POS, Food Stock & Shifts',
    description: 'Purpose-built for food service, bakeries, and dining venues. Features fast touch POS, recipe item costing, perishable supplier orders, and staff shifts.',
    iconName: 'Store',
    color: 'from-rose-500 to-pink-500',
    badgeBg: 'bg-rose-500/10 text-rose-300 border-rose-500/20',
    allowedModuleIds: [
      'dashboard',
      'pos',
      'products',
      'sales',
      'procurement',
      'suppliers',
      'employees',
      'accounting',
      'reports',
      'settings',
    ],
  },
  {
    id: 'healthcare',
    name: 'Healthcare Clinic & Pharmacy',
    tagline: 'Patient Records, Dispensary & Audit Compliance',
    description: 'Configured for medical clinics, dental practices, and pharmacies. Tracks patient CRM, pharmaceutical inventory, prescription sales, and strict audit trails.',
    iconName: 'ShieldCheck',
    color: 'from-teal-500 to-emerald-500',
    badgeBg: 'bg-teal-500/10 text-teal-300 border-teal-500/20',
    allowedModuleIds: [
      'dashboard',
      'customers',
      'products',
      'sales',
      'employees',
      'procurement',
      'accounting',
      'audit',
      'reports',
      'settings',
    ],
  },
  {
    id: 'construction',
    name: 'Construction & Contracting',
    tagline: 'Job Costing, Subcontractors & Milestones',
    description: 'Designed for general contractors, MEP, and civil engineering. Manages project phase milestones, heavy machinery maintenance, and subcontractor purchase orders.',
    iconName: 'FolderKanban',
    color: 'from-yellow-500 to-amber-600',
    badgeBg: 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20',
    allowedModuleIds: [
      'dashboard',
      'projects',
      'procurement',
      'quality',
      'suppliers',
      'customers',
      'employees',
      'accounting',
      'reports',
      'settings',
    ],
  },
];

export const STORAGE_KEY_CATEGORY = 'modern_erp_active_business_category';
export const STORAGE_KEY_CUSTOM_MODULES = 'modern_erp_custom_modules_overrides';

export function getInitialCategory(): BusinessCategoryId {
  if (typeof window === 'undefined') return 'wholesale';
  const saved = localStorage.getItem(STORAGE_KEY_CATEGORY);
  if (saved && BUSINESS_CATEGORIES.some(c => c.id === saved)) {
    return saved as BusinessCategoryId;
  }
  return 'wholesale';
}
