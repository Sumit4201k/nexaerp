// app/dashboard/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Store, Calculator } from 'lucide-react';
import { useERP } from '@/lib/erpContext';
import { BUSINESS_CATEGORIES } from '@/lib/businessModules';
import { getDashboardSummary } from '@/app/actions/erp';

interface DashboardSummary {
  organizationName: string;
  productCount: number;
  customerCount: number;
  employeeCount: number;
  warehouseCount: number;
  totalInventoryValue: number;
  lowStockCount: number;
  totalUnits: number;
  recentLogs: {
    id: string;
    action: string;
    resource: string;
    resourceId: string | null;
    createdAt: string;
  }[];
}

export default function DashboardPage() {
  const { activeCategoryId, activeCategory, selectCategory, visibleModules } = useERP();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    getDashboardSummary()
      .then(setSummary)
      .catch(() => {});
  }, []);

  const kpis = [
    {
      title: 'Inventory Valuation',
      value: summary ? `$${summary.totalInventoryValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}` : '—',
      meta: summary ? `${summary.totalUnits} units across ${summary.productCount} SKUs` : 'Loading...',
    },
    {
      title: 'Active Customers',
      value: summary ? String(summary.customerCount) : '—',
      meta: 'Organization CRM records',
    },
    {
      title: 'Staff Headcount',
      value: summary ? String(summary.employeeCount) : '—',
      meta: 'Active HR directory',
    },
    {
      title: 'Reorder Alerts',
      value: summary ? `${summary.lowStockCount} SKUs` : '—',
      meta: 'At or below reorder threshold',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
            {summary?.organizationName ? `${summary.organizationName} · ` : ''}
            {activeCategory.name}
          </p>
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight mt-0.5">
            Operations Overview
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/pos"
            className="px-3 py-1.5 rounded-md bg-[#121419] hover:bg-[#191c23] border border-[#232730] text-xs font-medium text-zinc-200 transition-colors inline-flex items-center gap-1.5"
          >
            <Store size={14} className="text-zinc-400" />
            POS Register
          </Link>
          <Link
            href="/dashboard/accounting"
            className="px-3 py-1.5 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium transition-colors inline-flex items-center gap-1.5"
          >
            <Calculator size={14} />
            General Ledger
          </Link>
        </div>
      </div>

      {/* Industry Preset Strip */}
      <div className="border-b border-[#232730] flex items-center gap-1 overflow-x-auto custom-scrollbar">
        {BUSINESS_CATEGORIES.map((cat) => {
          const isActive = cat.id === activeCategoryId;
          return (
            <button
              key={cat.id}
              onClick={() => selectCategory(cat.id)}
              className={`px-3 py-2 text-xs font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                isActive
                  ? 'border-zinc-100 text-zinc-100'
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {cat.name.split('(')[0].trim()}
            </button>
          );
        })}
      </div>

      {/* Live Database KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-[#121419] border border-[#232730] rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-[#232730]">
        {kpis.map((kpi, index) => (
          <div key={index} className="p-4 sm:p-5">
            <div className="text-xs text-zinc-400 font-medium mb-3">{kpi.title}</div>
            <div className="text-2xl font-semibold text-zinc-100 font-mono tabular-nums tracking-tight">
              {kpi.value}
            </div>
            <div className="text-[11px] text-zinc-500 mt-1">{kpi.meta}</div>
          </div>
        ))}
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Audit Activity */}
        <div className="lg:col-span-2 bg-[#121419] border border-[#232730] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#232730] flex items-center justify-between">
            <h2 className="text-sm font-medium text-zinc-100">Live system audit feed</h2>
            <Link
              href="/dashboard/audit"
              className="text-xs text-zinc-400 hover:text-zinc-100 transition-colors inline-flex items-center gap-1"
            >
              Full audit log <ArrowRight size={13} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#232730] text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  <th className="px-5 py-2.5 font-medium">Action</th>
                  <th className="px-5 py-2.5 font-medium">Resource</th>
                  <th className="px-5 py-2.5 font-medium">Reference</th>
                  <th className="px-5 py-2.5 font-medium text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232730] text-xs">
                {!summary ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-zinc-500">
                      Loading live events...
                    </td>
                  </tr>
                ) : summary.recentLogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-zinc-500">
                      No audit events yet. Add a product, customer, or employee to see live logs.
                    </td>
                  </tr>
                ) : (
                  summary.recentLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#191c23]/50 transition-colors">
                      <td className="px-5 py-3">
                        <span className="inline-block px-2 py-0.5 rounded text-[11px] font-mono bg-[#191c23] border border-[#2a2f3a] text-zinc-200">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-5 py-3 font-medium text-zinc-200">{log.resource}</td>
                      <td className="px-5 py-3 font-mono text-zinc-400">
                        {log.resourceId ? log.resourceId.slice(0, 12) : '—'}
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-zinc-500 tabular-nums">
                        {new Date(log.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Active Modules Directory */}
        <div className="bg-[#121419] border border-[#232730] rounded-lg flex flex-col">
          <div className="px-5 py-3.5 border-b border-[#232730] flex items-center justify-between">
            <h2 className="text-sm font-medium text-zinc-100">Enabled modules</h2>
            <span className="text-[11px] font-mono text-zinc-500 tabular-nums">
              {visibleModules.length} active
            </span>
          </div>

          <div className="divide-y divide-[#232730] flex-1 overflow-y-auto max-h-[340px] custom-scrollbar">
            {visibleModules.slice(0, 8).map((mod) => (
              <Link
                key={mod.id}
                href={mod.href}
                className="px-5 py-2.5 flex items-center justify-between hover:bg-[#191c23]/50 transition-colors group"
              >
                <div className="min-w-0 pr-3">
                  <div className="text-xs font-medium text-zinc-200 group-hover:text-white truncate">
                    {mod.label}
                  </div>
                  <div className="text-[11px] text-zinc-500 truncate">{mod.shortDesc}</div>
                </div>
                <ArrowRight size={13} className="text-zinc-600 group-hover:text-zinc-300 shrink-0" />
              </Link>
            ))}
          </div>

          <div className="px-5 py-3 border-t border-[#232730]">
            <Link
              href="/dashboard/settings"
              className="text-xs text-zinc-400 hover:text-zinc-100 transition-colors inline-flex items-center gap-1"
            >
              Manage modules in settings <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
