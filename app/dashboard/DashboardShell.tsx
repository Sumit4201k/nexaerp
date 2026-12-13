// app/dashboard/DashboardShell.tsx
'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Store,
  ShoppingCart,
  Briefcase,
  Package,
  Building2,
  ClipboardList,
  Truck,
  Factory,
  Navigation,
  FolderKanban,
  ShieldCheck,
  Calculator,
  Users,
  Wallet,
  BarChart3,
  UserCog,
  Key,
  History,
  Settings,
  LogOut,
  PanelLeft,
  ChevronDown,
  Layers,
  Check,
  X,
} from 'lucide-react';
import { ERPProvider, useERP } from '@/lib/erpContext';
import { BUSINESS_CATEGORIES, ERPModule } from '@/lib/businessModules';
import { logoutUser } from '@/app/actions/auth';
import type { SessionPayload } from '@/lib/session';

const iconMap: Record<string, React.ElementType> = {
  Home,
  Store,
  ShoppingCart,
  Briefcase,
  Package,
  Building2,
  ClipboardList,
  Truck,
  Factory,
  Navigation,
  FolderKanban,
  ShieldCheck,
  Calculator,
  Users,
  Wallet,
  BarChart3,
  UserCog,
  Key,
  History,
  Settings,
  Layers,
};

const GROUP_ORDER: ERPModule['group'][] = [
  'Core & Ops',
  'Supply & Trade',
  'Production & Delivery',
  'People & Finance',
  'Administration',
];

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || 'U';
}

function DashboardContent({
  children,
  session,
}: {
  children: React.ReactNode;
  session: SessionPayload;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const pathname = usePathname();

  const {
    activeCategoryId,
    activeCategory,
    selectCategory,
    visibleModules,
    allModules,
    toastMessage,
    dismissToast,
  } = useERP();

  const groupedModules = useMemo(() => {
    return GROUP_ORDER.map((group) => ({
      group,
      items: visibleModules.filter((m) => m.group === group),
    })).filter((g) => g.items.length > 0);
  }, [visibleModules]);

  return (
    <div className="flex h-screen bg-[#0c0d10] text-zinc-100 font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-3.5 py-2.5 bg-[#191c23] border border-[#313744] text-zinc-100 rounded-md shadow-lg"
        >
          <p className="text-xs font-medium">{toastMessage}</p>
          <button
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-60' : 'w-16'
        } bg-[#0f1115] border-r border-[#232730] transition-[width] duration-200 flex flex-col shrink-0`}
      >
        {/* Brand Header */}
        <div className="h-12 flex items-center justify-between px-4 border-b border-[#232730] shrink-0">
          <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <div className="w-6 h-6 rounded bg-zinc-100 text-zinc-950 flex items-center justify-center font-mono text-[11px] font-semibold tracking-tighter shrink-0">
              NX
            </div>
            {sidebarOpen && (
              <div className="min-w-0">
                <span className="font-semibold text-sm tracking-tight text-zinc-100 block truncate">
                  NexaERP
                </span>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2.5 py-3 space-y-5 overflow-y-auto custom-scrollbar">
          {groupedModules.map(({ group, items }) => (
            <div key={group}>
              {sidebarOpen && (
                <div className="px-2.5 mb-1.5 text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                  {group}
                </div>
              )}
              <div className="space-y-0.5">
                {items.map((item) => {
                  const isActive = pathname === item.href;
                  const IconComponent = iconMap[item.iconName] || Home;

                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      title={!sidebarOpen ? item.label : undefined}
                      className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] transition-colors ${
                        isActive
                          ? 'bg-[#191c23] text-zinc-100 font-medium border border-[#2a2f3a]'
                          : 'text-zinc-400 hover:text-zinc-100 hover:bg-[#191c23]/50 border border-transparent'
                      }`}
                    >
                      <IconComponent
                        size={16}
                        className={`shrink-0 ${
                          isActive ? 'text-zinc-100' : 'text-zinc-500'
                        }`}
                      />
                      {sidebarOpen && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-2.5 border-t border-[#232730] shrink-0 space-y-0.5">
          <form action={logoutUser}>
            <button
              type="submit"
              className="flex items-center gap-2.5 px-2.5 py-1.5 w-full rounded-md text-[13px] text-zinc-400 hover:text-zinc-100 hover:bg-[#191c23]/50 transition-colors cursor-pointer"
            >
              <LogOut size={16} className="shrink-0 text-zinc-500" />
              {sidebarOpen && <span>Sign out</span>}
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="h-12 border-b border-[#232730] bg-[#0c0d10] px-4 sm:px-6 flex items-center justify-between shrink-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 -ml-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-[#191c23] transition-colors cursor-pointer"
              aria-label="Toggle sidebar"
            >
              <PanelLeft size={16} />
            </button>

            <div className="h-4 w-px bg-[#232730]" />

            {/* Industry Mode Switcher */}
            <div className="relative">
              <button
                onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
                className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#121419] hover:bg-[#191c23] border border-[#232730] text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
              >
                <span className="text-zinc-500">Mode:</span>
                <span>{activeCategory.name.split('(')[0].trim()}</span>
                <span className="text-[11px] font-mono text-zinc-500 tabular-nums">
                  ({visibleModules.length}/{allModules.length})
                </span>
                <ChevronDown size={13} className="text-zinc-500" />
              </button>

              {categoryDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setCategoryDropdownOpen(false)}
                  />
                  <div className="absolute left-0 top-full mt-1.5 w-72 bg-[#121419] border border-[#232730] rounded-lg p-1.5 shadow-xl z-50">
                    <div className="px-2.5 py-1.5 border-b border-[#232730] mb-1">
                      <p className="text-xs font-medium text-zinc-200">Business profile</p>
                      <p className="text-[11px] text-zinc-500">Filters sidebar to relevant modules.</p>
                    </div>

                    <div className="max-h-72 overflow-y-auto space-y-0.5 custom-scrollbar">
                      {BUSINESS_CATEGORIES.map((cat) => {
                        const isSelected = cat.id === activeCategoryId;
                        return (
                          <button
                            key={cat.id}
                            onClick={() => {
                              selectCategory(cat.id);
                              setCategoryDropdownOpen(false);
                            }}
                            className={`w-full text-left px-2.5 py-2 rounded-md transition-colors flex items-start justify-between gap-2 cursor-pointer ${
                              isSelected
                                ? 'bg-[#191c23] text-zinc-100'
                                : 'hover:bg-[#191c23]/60 text-zinc-300'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-medium truncate">{cat.name}</div>
                              <div className="text-[11px] text-zinc-500 truncate">{cat.tagline}</div>
                            </div>
                            {isSelected && <Check size={14} className="text-zinc-200 shrink-0 mt-0.5" />}
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-1.5 mt-1 border-t border-[#232730] px-2 pb-1">
                      <Link
                        href="/dashboard/settings"
                        onClick={() => setCategoryDropdownOpen(false)}
                        className="text-[11px] text-zinc-400 hover:text-zinc-100 transition-colors"
                      >
                        Configure individual modules →
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/pos"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#121419] hover:bg-[#191c23] border border-[#232730] text-xs font-medium text-zinc-200 transition-colors"
            >
              <Store size={13} className="text-zinc-400" />
              <span>POS</span>
            </Link>

            <div className="h-4 w-px bg-[#232730] hidden sm:block" />

            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#191c23] border border-[#313744] flex items-center justify-center font-mono text-[10px] font-medium text-zinc-200">
                {getInitials(session.name)}
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="text-xs font-medium text-zinc-200">{session.name}</div>
                <div className="text-[10px] text-zinc-500">{session.organizationName}</div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 overflow-y-auto p-5 sm:p-7">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default function DashboardShell({
  children,
  session,
}: {
  children: React.ReactNode;
  session: SessionPayload;
}) {
  return (
    <ERPProvider>
      <DashboardContent session={session}>{children}</DashboardContent>
    </ERPProvider>
  );
}
