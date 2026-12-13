// app/dashboard/layout.tsx
'use client';

import React, { useState } from 'react';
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
  Menu,
  ChevronDown,
  Layers,
  Sparkles,
  Check,
  X,
  SlidersHorizontal,
  Bell
} from 'lucide-react';
import { ERPProvider, useERP } from '@/lib/erpContext';
import { BUSINESS_CATEGORIES, BusinessCategoryId } from '@/lib/businessModules';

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

function DashboardContent({ children }: { children: React.ReactNode }) {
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
    dismissToast 
  } = useERP();

  return (
    <div className="flex h-screen bg-[#030303] text-zinc-100 font-sans selection:bg-violet-500/30">
      
      {/* Toast Alert Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 bg-[#161618] border border-violet-500/40 text-white rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.8)] animate-in fade-in slide-in-from-bottom-5">
          <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
          <p className="text-sm font-medium">{toastMessage}</p>
          <button 
            onClick={dismissToast}
            className="text-zinc-400 hover:text-white ml-2"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Sidebar */}
      <aside 
        className={`${
          sidebarOpen ? 'w-72' : 'w-20'
        } bg-[#0a0a0a] border-r border-white/[0.05] transition-all duration-300 ease-in-out flex flex-col relative z-20 shrink-0`}
      >
        {/* Brand header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/[0.05] shrink-0">
          <div className="flex items-center gap-3">
            <div className="min-w-[36px] h-9 bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.3)]">
              <span className="font-bold text-white text-lg leading-none">E</span>
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="font-semibold text-base tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400 whitespace-nowrap">
                  ModernERP
                </h1>
                <p className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase">Enterprise 360</p>
              </div>
            )}
          </div>
        </div>

        {/* Active Industry Badge in Sidebar */}
        {sidebarOpen && (
          <div className="px-4 py-3 border-b border-white/[0.04] bg-white/[0.01]">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">Business Mode</span>
              <span className="text-[10px] text-violet-400 font-mono">
                {visibleModules.length}/{allModules.length} Active
              </span>
            </div>
            <div 
              onClick={() => setCategoryDropdownOpen(true)}
              className="px-2.5 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.05] flex items-center justify-between cursor-pointer transition-all group"
            >
              <div className="flex items-center gap-2 truncate">
                <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${activeCategory.color}`} />
                <span className="text-xs font-semibold text-zinc-200 group-hover:text-white truncate">
                  {activeCategory.name.split('(')[0].trim()}
                </span>
              </div>
              <ChevronDown size={14} className="text-zinc-500 group-hover:text-zinc-300 shrink-0 ml-1" />
            </div>
          </div>
        )}

        {/* Dynamic Navigation Menu Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
          {visibleModules.map((item) => {
            const isActive = pathname === item.href;
            const IconComponent = iconMap[item.iconName] || Home;
            
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200 group relative ${
                  isActive 
                    ? 'bg-violet-500/10 text-violet-300 font-semibold' 
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.02]'
                }`}
                title={!sidebarOpen ? item.label : undefined}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-violet-500 rounded-r-full shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
                )}
                
                <IconComponent 
                  size={18} 
                  className={`shrink-0 transition-colors ${
                    isActive ? 'text-violet-400' : 'text-zinc-500 group-hover:text-zinc-300'
                  }`} 
                />

                {sidebarOpen && (
                  <div className="flex items-center justify-between w-full min-w-0">
                    <span className="text-sm whitespace-nowrap overflow-hidden text-ellipsis">
                      {item.label}
                    </span>
                    {item.badge && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-400 font-mono shrink-0 ml-1">
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-white/[0.05] shrink-0 space-y-1">
          {sidebarOpen && (
            <Link 
              href="/dashboard/settings"
              className="flex items-center gap-3 px-3 py-2 w-full rounded-xl transition-all text-xs text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.02]"
            >
              <SlidersHorizontal size={16} className="text-zinc-500" />
              <span>Customize Modules</span>
            </Link>
          )}

          <Link
            href="/login"
            className="flex items-center gap-3 px-3 py-2 w-full rounded-xl transition-all text-zinc-400 hover:bg-red-500/10 hover:text-red-400 group"
          >
            <LogOut size={18} className="shrink-0 text-zinc-500 group-hover:text-red-400 transition-colors" />
            {sidebarOpen && <span className="font-medium text-sm whitespace-nowrap">Logout</span>}
          </Link>
        </div>
      </aside>

      {/* Main App Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-violet-500/5 blur-[120px] pointer-events-none" />

        {/* Top Header Bar */}
        <header className="h-16 border-b border-white/[0.05] bg-[#030303]/75 backdrop-blur-xl px-6 sm:px-8 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)} 
              className="p-2 -ml-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05] transition-colors focus:outline-none"
              title="Toggle Sidebar"
            >
              <Menu size={20} />
            </button>

            {/* Business Category Switcher in Top Navigation */}
            <div className="relative">
              <button
                onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
                className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] text-sm font-medium transition-all group"
              >
                <div className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${activeCategory.color}`} />
                <span className="text-zinc-300 group-hover:text-white">
                  Industry: <strong className="text-white">{activeCategory.name.split('(')[0].trim()}</strong>
                </span>
                <span className="hidden md:inline-block px-2 py-0.2 rounded-full text-[10px] bg-violet-500/10 text-violet-300 font-mono">
                  {visibleModules.length} Modules
                </span>
                <ChevronDown size={14} className="text-zinc-400 group-hover:text-white transition-transform" />
              </button>

              {/* Dropdown Menu for Business Category */}
              {categoryDropdownOpen && (
                <div className="absolute left-0 top-full mt-2 w-80 bg-[#0d0d0f] border border-white/[0.1] rounded-2xl p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-2 border-b border-white/[0.06] mb-1">
                    <p className="text-xs font-semibold text-white">Select Business Category</p>
                    <p className="text-[11px] text-zinc-400">Sidebar auto-filters to show only what your business requires.</p>
                  </div>

                  <div className="max-h-80 overflow-y-auto space-y-1 custom-scrollbar">
                    {BUSINESS_CATEGORIES.map((cat) => {
                      const isSelected = cat.id === activeCategoryId;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => {
                            selectCategory(cat.id);
                            setCategoryDropdownOpen(false);
                          }}
                          className={`w-full text-left p-2.5 rounded-xl transition-all flex items-start justify-between gap-3 ${
                            isSelected 
                              ? 'bg-violet-600/15 border border-violet-500/30 text-white' 
                              : 'hover:bg-white/[0.04] text-zinc-300'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${cat.color}`} />
                              <span className="text-xs font-semibold">{cat.name}</span>
                            </div>
                            <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-1">{cat.tagline}</p>
                          </div>
                          {isSelected && <Check size={16} className="text-violet-400 shrink-0 mt-0.5" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2 mt-1 border-t border-white/[0.06] px-2 flex justify-between items-center">
                    <Link
                      href="/dashboard/settings"
                      onClick={() => setCategoryDropdownOpen(false)}
                      className="text-[11px] text-violet-400 hover:text-violet-300 font-medium"
                    >
                      Fine-tune individual modules →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* User profile & Global shortcuts */}
          <div className="flex items-center gap-4">
            <Link 
              href="/dashboard/pos"
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/20 text-xs font-semibold transition-all"
            >
              <Store size={14} /> Quick POS Register
            </Link>

            <div className="flex items-center gap-3 cursor-pointer group">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-zinc-200 group-hover:text-white transition-colors">Rahim Khan</p>
                <p className="text-xs text-zinc-500">CTO & Enterprise Admin</p>
              </div>
              <div className="w-9 h-9 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-full flex items-center justify-center font-medium text-sm text-white ring-2 ring-transparent group-hover:ring-violet-500/30 transition-all shadow-md">
                RK
              </div>
            </div>
          </div>
        </header>

        {/* Page Content Body */}
        <main className="flex-1 overflow-y-auto p-6 sm:p-8 relative z-0">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ERPProvider>
      <DashboardContent>{children}</DashboardContent>
    </ERPProvider>
  );
}