// app/dashboard/settings/page.tsx
'use client';

import React, { useState } from 'react';
import { 
  Building2, 
  Layers, 
  SlidersHorizontal, 
  Shield, 
  Bell, 
  Paintbrush, 
  Check, 
  RotateCcw, 
  Sparkles,
  ToggleLeft,
  ToggleRight,
  DollarSign
} from 'lucide-react';
import { useERP } from '@/lib/erpContext';
import { BUSINESS_CATEGORIES, ERP_MODULES, BusinessCategoryId } from '@/lib/businessModules';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'modules' | 'org' | 'tax' | 'security'>('modules');

  const { 
    activeCategoryId, 
    activeCategory, 
    selectCategory, 
    allModules, 
    activeModuleIds,
    isModuleActive, 
    toggleModule, 
    resetToCategoryDefaults 
  } = useERP();

  // Organization form state
  const [orgData, setOrgData] = useState({
    name: 'Acme Global Enterprises',
    taxId: 'US-EIN-9841203',
    currency: 'USD ($)',
    email: 'operations@acmecorp.com',
    phone: '+1 (800) 555-0199',
    address: '123 Innovation Drive, Tech District, San Francisco, CA',
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveOrg = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-8 max-w-6xl fade-in">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">System Settings & Industry Configuration</h2>
        <p className="text-zinc-400 text-sm mt-1">
          Customize active business modules, industry presets, organization credentials and fiscal defaults.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Settings Navigation Sidebar */}
        <nav className="w-full lg:w-64 space-y-1.5 shrink-0 bg-[#0a0a0a] border border-white/[0.05] p-3 rounded-2xl">
          <button
            onClick={() => setActiveTab('modules')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'modules'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white hover:bg-white/[0.02]'
            }`}
          >
            <SlidersHorizontal size={18} />
            <span>Business & Modules</span>
          </button>

          <button
            onClick={() => setActiveTab('org')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'org'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white hover:bg-white/[0.02]'
            }`}
          >
            <Building2 size={18} />
            <span>Organization Profile</span>
          </button>

          <button
            onClick={() => setActiveTab('tax')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'tax'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white hover:bg-white/[0.02]'
            }`}
          >
            <DollarSign size={18} />
            <span>Fiscal & Taxes</span>
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'security'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white hover:bg-white/[0.02]'
            }`}
          >
            <Shield size={18} />
            <span>Security & RBAC</span>
          </button>
        </nav>

        {/* Content Area */}
        <div className="flex-1 w-full bg-[#0a0a0a] border border-white/[0.05] rounded-2xl p-6 sm:p-8 shadow-2xl">
          
          {/* TAB 1: Business Category & Modules Customization */}
          {activeTab === 'modules' && (
            <div className="space-y-8">
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Sparkles size={20} className="text-violet-400" />
                  Business Category & Industry Presets
                </h3>
                <p className="text-zinc-400 text-xs sm:text-sm mt-1">
                  Choose your business type. When selected, the ERP automatically hides irrelevant modules and optimizes the interface for your exact operational workflow.
                </p>
              </div>

              {/* Business Categories Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {BUSINESS_CATEGORIES.map(cat => {
                  const isSelected = cat.id === activeCategoryId;
                  return (
                    <div
                      key={cat.id}
                      onClick={() => selectCategory(cat.id)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between group ${
                        isSelected 
                          ? 'border-violet-500 bg-violet-600/10 shadow-[0_0_20px_rgba(139,92,246,0.15)] ring-1 ring-violet-500/50'
                          : 'border-white/[0.05] bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/[0.1]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${cat.color}`} />
                          <h4 className="text-sm font-bold text-white group-hover:text-violet-300 transition-colors">
                            {cat.name}
                          </h4>
                        </div>
                        {isSelected && (
                          <span className="p-1 rounded-full bg-violet-600 text-white">
                            <Check size={12} />
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-400 line-clamp-2">{cat.description}</p>
                      <div className="mt-3 pt-2 border-t border-white/[0.04] flex items-center justify-between text-[11px] text-zinc-500">
                        <span>Modules: <strong className="text-zinc-300">{cat.allowedModuleIds.length} enabled</strong></span>
                        <span className="text-violet-400 font-medium">{isSelected ? 'Active Now' : 'Click to Switch'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Fine-Tuning Module Switches */}
              <div className="pt-6 border-t border-white/[0.08] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-base font-bold text-white">Individual Module Activation</h4>
                    <p className="text-xs text-zinc-400">
                      Toggle specific modules ON or OFF to create a custom ERP configuration tailored to your company.
                    </p>
                  </div>
                  <button
                    onClick={resetToCategoryDefaults}
                    className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold text-zinc-300 flex items-center gap-1.5 transition-colors self-start sm:self-auto"
                  >
                    <RotateCcw size={12} /> Reset to {activeCategory.name.split('(')[0].trim()} Defaults
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {allModules.map(mod => {
                    const active = isModuleActive(mod.id);
                    const isDashboard = mod.id === 'dashboard';

                    return (
                      <div 
                        key={mod.id}
                        onClick={() => !isDashboard && toggleModule(mod.id)}
                        className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                          active
                            ? 'bg-white/[0.02] border-white/[0.08] hover:border-violet-500/40'
                            : 'bg-white/[0.005] border-white/[0.03] opacity-60'
                        } ${isDashboard ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        <div className="min-w-0 pr-3">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white">{mod.label}</span>
                            {mod.badge && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-violet-500/10 text-violet-400 font-mono">
                                {mod.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-500 truncate mt-0.5">{mod.shortDesc}</p>
                        </div>

                        {/* Switch UI */}
                        <div className="shrink-0">
                          <button
                            type="button"
                            disabled={isDashboard}
                            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                              active ? 'bg-violet-600' : 'bg-zinc-800'
                            }`}
                          >
                            <div 
                              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                                active ? 'translate-x-5' : 'translate-x-0'
                              }`} 
                            />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Organization Profile */}
          {activeTab === 'org' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-white">Organization & Master Entity</h3>
                <p className="text-zinc-400 text-xs sm:text-sm mt-1">Configure legal company name, registration tax ID and corporate address.</p>
              </div>

              {savedSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-semibold flex items-center gap-2">
                  <Check size={16} /> Organization profile updated successfully!
                </div>
              )}

              <form onSubmit={handleSaveOrg} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-zinc-300">Company Legal Name</label>
                    <input 
                      type="text" 
                      value={orgData.name}
                      onChange={(e) => setOrgData({ ...orgData, name: e.target.value })}
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-zinc-300">Corporate Tax ID / EIN</label>
                    <input 
                      type="text" 
                      value={orgData.taxId}
                      onChange={(e) => setOrgData({ ...orgData, taxId: e.target.value })}
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-zinc-300">Primary Contact Email</label>
                    <input 
                      type="email" 
                      value={orgData.email}
                      onChange={(e) => setOrgData({ ...orgData, email: e.target.value })}
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-zinc-300">HQ Phone</label>
                    <input 
                      type="text" 
                      value={orgData.phone}
                      onChange={(e) => setOrgData({ ...orgData, phone: e.target.value })}
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-300">Headquarters Address</label>
                  <textarea 
                    rows={3}
                    value={orgData.address}
                    onChange={(e) => setOrgData({ ...orgData, address: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500 resize-none"
                  />
                </div>

                <button 
                  type="submit"
                  className="px-6 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-semibold shadow-md transition-all"
                >
                  Save Profile Changes
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: Fiscal & Taxes */}
          {activeTab === 'tax' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-white">Fiscal Year & Tax Schedules</h3>
                <p className="text-zinc-400 text-xs sm:text-sm mt-1">Configure global accounting currencies, tax jurisdictions and depreciation methods.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] space-y-2">
                  <label className="text-xs font-medium text-zinc-300">Base Currency</label>
                  <select defaultValue="USD" className="w-full bg-[#0a0a0a] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white">
                    <option value="USD">USD ($) - United States Dollar</option>
                    <option value="EUR">EUR (€) - Euro</option>
                    <option value="GBP">GBP (£) - British Pound</option>
                    <option value="CAD">CAD ($) - Canadian Dollar</option>
                  </select>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] space-y-2">
                  <label className="text-xs font-medium text-zinc-300">Sales Tax / VAT Rate</label>
                  <input type="text" defaultValue="8.25%" className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white" />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Security & RBAC */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-white">Security & Audit Policies</h3>
                <p className="text-zinc-400 text-xs sm:text-sm mt-1">Manage single sign-on (SSO), two-factor authentication and SOC-2 compliance retention.</p>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">Two-Factor Authentication (MFA)</p>
                    <p className="text-xs text-zinc-400">Enforce hardware token or TOTP for all financial posting roles.</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400">
                    Enforced
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">Immutable Audit Trail Retention</p>
                    <p className="text-xs text-zinc-400">Cryptographically signed transaction logs retained for 7 years.</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-500/10 text-violet-400">
                    Active (SOC-2)
                  </span>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}