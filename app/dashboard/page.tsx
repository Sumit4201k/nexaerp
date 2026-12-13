// app/dashboard/page.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  DollarSign, 
  Users, 
  Package, 
  CreditCard, 
  Activity,
  Layers,
  Store,
  Factory,
  Truck,
  Briefcase,
  ShieldCheck,
  FolderKanban,
  Calculator,
  Plus,
  ArrowRight,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { useERP } from '@/lib/erpContext';
import { BUSINESS_CATEGORIES, BusinessCategoryId } from '@/lib/businessModules';

export default function DashboardPage() {
  const { activeCategoryId, activeCategory, selectCategory, visibleModules } = useERP();

  // Dynamic KPIs according to active business category
  const getCategoryKPIs = () => {
    switch (activeCategoryId) {
      case 'retail':
      case 'restaurant':
        return [
          { title: 'Today POS Store Revenue', value: '$14,890.50', change: '+24.5%', isPositive: true, icon: DollarSign, sub: '84 tickets tendered' },
          { title: 'Avg Basket Size', value: '$84.20', change: '+5.2%', isPositive: true, icon: CreditCard, sub: '3.4 items / ticket' },
          { title: 'Inventory Reorder Alerts', value: '4 SKUs', change: '-2 items', isPositive: true, icon: Package, sub: 'Below minimum threshold' },
          { title: 'Customer Loyalty Visits', value: '312', change: '+18.0%', isPositive: true, icon: Users, sub: 'Walk-ins & repeats' },
        ];
      case 'manufacturing':
        return [
          { title: 'Active Shop Work Orders', value: '18 Orders', change: '+3 new', isPositive: true, icon: Factory, sub: 'On assembly lines' },
          { title: 'Monthly Finished Yield', value: '98.4%', change: '+0.8%', isPositive: true, icon: Activity, sub: '0.6% scrap tolerance' },
          { title: 'Raw Materials PO Spend', value: '$64,200', change: '-4.1%', isPositive: true, icon: DollarSign, sub: 'Direct factory vendor buy' },
          { title: 'Machinery Uptime', value: '99.2%', change: '+1.5%', isPositive: true, icon: ShieldCheck, sub: 'Cleanroom & CNC cells' },
        ];
      case 'services':
        return [
          { title: 'Billable Staff Utilization', value: '94.2%', change: '+6.1%', isPositive: true, icon: Activity, sub: '520 billable hrs logged' },
          { title: 'Active Client Contracts', value: '12 Retainers', change: '+2 new', isPositive: true, icon: Briefcase, sub: '$290k contract value' },
          { title: 'Monthly Invoiced Retainers', value: '$78,400', change: '+14.2%', isPositive: true, icon: DollarSign, sub: 'Net consulting revenue' },
          { title: 'Delivery Milestone Health', value: '100%', change: 'On Track', isPositive: true, icon: FolderKanban, sub: 'Zero SLA breaches' },
        ];
      case 'wholesale':
      default:
        return [
          { title: 'Gross B2B Revenue (MTD)', value: '$184,520.00', change: '+18.4%', isPositive: true, icon: DollarSign, sub: 'Trade invoices & contracts' },
          { title: 'Active Warehouses Stock', value: '24,750 Units', change: '+12.1%', isPositive: true, icon: Package, sub: 'Across 3 distribution hubs' },
          { title: 'Pending Vendor POs', value: '$72,500.00', change: '4 orders', isPositive: true, icon: Truck, sub: 'Goods receipt expected' },
          { title: 'Active Corporate Clients', value: '142 Accounts', change: '+9 accounts', isPositive: true, icon: Users, sub: '88% repeat orders' },
        ];
    }
  };

  const currentKPIs = getCategoryKPIs();

  const recentActivity = [
    { id: 1, action: 'B2B Sales Invoice Settled', user: 'TechNova Solutions', amount: '+$12,500.00', time: '5 mins ago', status: 'Completed' },
    { id: 2, action: 'POS Ticket Paid (Terminal 01)', user: 'Walk-in Customer', amount: '+$449.00', time: '14 mins ago', status: 'Completed' },
    { id: 3, action: 'Work Order Released (Assembly)', user: 'Assembly Line Alpha', amount: '150 Units', time: '1 hour ago', status: 'In Progress' },
    { id: 4, action: 'Vendor PO Issued to Silicon Micro', user: 'Procurement Dept', amount: '-$45,000.00', time: '3 hours ago', status: 'Approved' },
    { id: 5, action: 'Direct Deposit Payroll Disbursed', user: 'All Staff (Monthly)', amount: '-$38,011.00', time: '5 hours ago', status: 'Processed' },
  ];

  return (
    <div className="space-y-8 fade-in">
      
      {/* 30-Year Expert Header & Business Category Fast Switcher Banner */}
      <div className="bg-gradient-to-r from-violet-950/40 via-purple-950/20 to-black border border-violet-500/20 rounded-2xl p-6 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${activeCategory.badgeBg}`}>
                ● Active Profile: {activeCategory.name}
              </span>
              <span className="text-xs text-zinc-400">
                {visibleModules.length} Modules Online & Interactive
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Enterprise Operations Center
            </h2>
            <p className="text-zinc-300 text-sm mt-1 max-w-2xl">
              {activeCategory.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link 
              href="/dashboard/pos"
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all flex items-center gap-2"
            >
              <Store size={16} /> Open POS Register
            </Link>
            <Link 
              href="/dashboard/accounting"
              className="px-4 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-semibold shadow-[0_0_15px_rgba(139,92,246,0.3)] transition-all flex items-center gap-2"
            >
              <Calculator size={16} /> Financial Ledger
            </Link>
          </div>
        </div>

        {/* 1-Click Fast Business Category Selector Pills */}
        <div className="mt-6 pt-5 border-t border-white/[0.08] relative z-10">
          <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
            <Sparkles size={14} className="text-violet-400" /> Click to instantly preview ERP tailored for your business:
          </p>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
            {BUSINESS_CATEGORIES.map(cat => {
              const isActive = cat.id === activeCategoryId;
              return (
                <button
                  key={cat.id}
                  onClick={() => selectCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 border ${
                    isActive
                      ? 'bg-violet-600 text-white border-violet-400 shadow-[0_0_15px_rgba(139,92,246,0.4)] scale-[1.02]'
                      : 'bg-white/[0.03] text-zinc-300 hover:text-white hover:bg-white/[0.07] border-white/[0.06]'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${cat.color}`} />
                  <span>{cat.name.split('(')[0].trim()}</span>
                  {isActive && <CheckCircle2 size={13} className="text-white" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {currentKPIs.map((kpi, index) => (
          <div key={index} className="bg-[#0a0a0a] border border-white/[0.05] p-6 rounded-2xl relative overflow-hidden group hover:border-violet-500/30 transition-all">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-violet-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 bg-white/[0.03] rounded-xl border border-white/[0.05]">
                <kpi.icon size={20} className="text-violet-400" />
              </div>
              <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${
                kpi.isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
              }`}>
                {kpi.isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {kpi.change}
              </div>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-white mb-0.5">{kpi.value}</h3>
              <p className="text-zinc-400 text-sm font-medium">{kpi.title}</p>
              <p className="text-xs text-zinc-500 mt-1">{kpi.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid: Live ERP Operations & Active Modules Quick Launch */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (2 Cols): Live Transaction Stream */}
        <div className="lg:col-span-2 bg-[#0a0a0a] border border-white/[0.05] rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-white">Live Enterprise Transaction Feed</h3>
              <p className="text-xs text-zinc-500">Real-time synchronized across all departments</p>
            </div>
            <Link 
              href="/dashboard/sales" 
              className="text-xs text-violet-400 hover:text-violet-300 font-semibold transition-colors flex items-center gap-1"
            >
              All Invoices <ArrowRight size={14} />
            </Link>
          </div>
          
          <div className="space-y-3">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/[0.03] hover:bg-white/[0.04] transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center border border-violet-500/20 text-violet-400">
                    <Activity size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-100">{activity.action}</p>
                    <p className="text-xs text-zinc-400">{activity.user} • <span className="text-zinc-500">{activity.time}</span></p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-white font-mono">{activity.amount}</p>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-medium">
                    {activity.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Active Module Launcher */}
        <div className="bg-[#0a0a0a] border border-white/[0.05] rounded-2xl p-6 flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Current Mode Modules</h3>
              <span className="text-xs font-mono text-violet-400 font-semibold">{visibleModules.length} Active</span>
            </div>
            <p className="text-xs text-zinc-400 mb-4">
              These operational modules are enabled for <strong>{activeCategory.name.split('(')[0].trim()}</strong>:
            </p>

            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar">
              {visibleModules.slice(0, 7).map(mod => (
                <Link
                  key={mod.id}
                  href={mod.href}
                  className="p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.03] flex items-center justify-between group transition-all"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-sm font-semibold text-zinc-200 group-hover:text-white truncate">
                      {mod.label}
                    </p>
                    <p className="text-[11px] text-zinc-500 truncate">{mod.shortDesc}</p>
                  </div>
                  <ArrowRight size={14} className="text-zinc-500 group-hover:text-violet-400 transition-colors shrink-0" />
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-white/[0.05]">
            <Link
              href="/dashboard/settings"
              className="w-full py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-zinc-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all border border-white/[0.05]"
            >
              Customize Industry Modules in Settings →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}