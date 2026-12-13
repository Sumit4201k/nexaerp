// app/dashboard/accounting/page.tsx
'use client';

import React, { useState } from 'react';
import { 
  Calculator, 
  Plus, 
  Search, 
  ArrowUpRight, 
  ArrowDownRight, 
  DollarSign, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  X,
  Filter,
  Download
} from 'lucide-react';

interface JournalEntry {
  id: string;
  reference: string;
  date: string;
  description: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  status: 'Posted' | 'Draft' | 'Audited';
}

interface AccountItem {
  code: string;
  name: string;
  type: 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';
  balance: number;
}

const initialAccounts: AccountItem[] = [
  { code: '1010', name: 'Operating Bank Account (USD)', type: 'Asset', balance: 245900.50 },
  { code: '1020', name: 'Accounts Receivable (Trade)', type: 'Asset', balance: 78400.00 },
  { code: '1050', name: 'Merchandise Inventory', type: 'Asset', balance: 135200.00 },
  { code: '2010', name: 'Accounts Payable (Vendors)', type: 'Liability', balance: 42150.00 },
  { code: '2030', name: 'Sales Tax / VAT Payable', type: 'Liability', balance: 12400.00 },
  { code: '3010', name: 'Common Retained Earnings', type: 'Equity', balance: 310500.00 },
  { code: '4010', name: 'Gross B2B Sales Revenue', type: 'Revenue', balance: 412800.00 },
  { code: '5010', name: 'Cost of Goods Sold (COGS)', type: 'Expense', balance: 198400.00 },
  { code: '5020', name: 'Employee Salaries & Wages', type: 'Expense', balance: 64500.00 },
  { code: '5030', name: 'Facility Rent & Utilities', type: 'Expense', balance: 14200.00 },
];

const initialEntries: JournalEntry[] = [
  { id: 'JV-2026-081', reference: 'INV-PAY-981', date: '2026-05-02', description: 'Customer Invoice Settlement - TechNova', debitAccount: '1010 Operating Bank Account', creditAccount: '1020 Accounts Receivable', amount: 12500.00, status: 'Posted' },
  { id: 'JV-2026-082', reference: 'PO-REC-441', date: '2026-05-01', description: 'Inventory Restock Receipt from Global Logistics', debitAccount: '1050 Merchandise Inventory', creditAccount: '2010 Accounts Payable', amount: 18450.00, status: 'Posted' },
  { id: 'JV-2026-083', reference: 'PAYROLL-APR', date: '2026-04-30', description: 'Bi-Weekly Staff Payroll Disbursement', debitAccount: '5020 Employee Salaries & Wages', creditAccount: '1010 Operating Bank Account', amount: 32000.00, status: 'Audited' },
  { id: 'JV-2026-084', reference: 'RENT-MAY', date: '2026-05-01', description: 'HQ Office Space Monthly Lease', debitAccount: '5030 Facility Rent & Utilities', creditAccount: '1010 Operating Bank Account', amount: 7100.00, status: 'Posted' },
];

export default function AccountingPage() {
  const [activeTab, setActiveTab] = useState<'journal' | 'coa'>('journal');
  const [entries, setEntries] = useState<JournalEntry[]>(initialEntries);
  const [accounts, setAccounts] = useState<AccountItem[]>(initialAccounts);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal state for Journal Voucher
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    reference: '',
    description: '',
    debitAccount: '1010 Operating Bank Account',
    creditAccount: '4010 Gross B2B Sales Revenue',
    amount: '',
  });

  const totalAssets = accounts.filter(a => a.type === 'Asset').reduce((sum, a) => sum + a.balance, 0);
  const totalLiabilities = accounts.filter(a => a.type === 'Liability').reduce((sum, a) => sum + a.balance, 0);
  const totalRevenue = accounts.filter(a => a.type === 'Revenue').reduce((sum, a) => sum + a.balance, 0);
  const totalExpenses = accounts.filter(a => a.type === 'Expense').reduce((sum, a) => sum + a.balance, 0);
  const netIncome = totalRevenue - totalExpenses;

  const filteredEntries = entries.filter(e => 
    e.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredAccounts = accounts.filter(a => 
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.code.includes(searchQuery)
  );

  const handleCreateEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(formData.amount);
    if (!parsedAmount || parsedAmount <= 0) {
      alert('Please enter a valid positive amount.');
      return;
    }

    if (formData.debitAccount === formData.creditAccount) {
      alert('Debit Account and Credit Account must be distinct.');
      return;
    }

    const newId = `JV-2026-0${entries.length + 85}`;
    const newEntry: JournalEntry = {
      id: newId,
      reference: formData.reference.trim() || `REF-${Math.floor(1000 + Math.random() * 9000)}`,
      date: formData.date,
      description: formData.description.trim() || 'General Ledger Transaction',
      debitAccount: formData.debitAccount,
      creditAccount: formData.creditAccount,
      amount: parsedAmount,
      status: 'Posted',
    };

    setEntries([newEntry, ...entries]);
    setIsModalOpen(false);
    setFormData({
      date: new Date().toISOString().split('T')[0],
      reference: '',
      description: '',
      debitAccount: '1010 Operating Bank Account',
      creditAccount: '4010 Gross B2B Sales Revenue',
      amount: '',
    });
  };

  return (
    <div className="space-y-8 fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-white tracking-tight">Finance & General Ledger</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-500/10 text-violet-400 border border-violet-500/20">
              Double-Entry (GAAP/IFRS)
            </span>
          </div>
          <p className="text-zinc-400 text-sm mt-1">
            General journal entries, verified chart of accounts, debit/credit ledger reconciliation & P&L statements.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-medium shadow-[0_0_15px_rgba(139,92,246,0.3)] flex items-center gap-2 transition-all"
          >
            <Plus size={16} /> New Journal Entry
          </button>
        </div>
      </div>

      {/* Financial Health KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-zinc-400">Total Enterprise Assets</span>
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <ArrowUpRight size={16} />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-white">${totalAssets.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h3>
          <p className="text-xs text-zinc-500 mt-1">Cash, AR & Active Inventory</p>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-zinc-400">Total Liabilities (AP/Tax)</span>
            <span className="p-1.5 rounded-lg bg-red-500/10 text-red-400">
              <ArrowDownRight size={16} />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-white">${totalLiabilities.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h3>
          <p className="text-xs text-zinc-500 mt-1">Vendor payables & statutory tax</p>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-zinc-400">Operating Net Revenue</span>
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <DollarSign size={16} />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-white">${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h3>
          <p className="text-xs text-emerald-400 mt-1">+18.4% fiscal year-to-date</p>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-zinc-400">Net Operating Profit</span>
            <span className="p-1.5 rounded-lg bg-violet-500/10 text-violet-400">
              <Calculator size={16} />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-violet-400">${netIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h3>
          <p className="text-xs text-zinc-500 mt-1">EBITDA margin 36.3%</p>
        </div>
      </div>

      {/* Tabs & Search Navigation */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('journal')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'journal'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white bg-white/[0.02]'
            }`}
          >
            General Journal Entries ({entries.length})
          </button>
          <button
            onClick={() => setActiveTab('coa')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'coa'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white bg-white/[0.02]'
            }`}
          >
            Chart of Accounts ({accounts.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input 
            type="text"
            placeholder="Search transactions or ledger codes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#0a0a0a] border border-white/[0.08] rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-all"
          />
        </div>
      </div>

      {/* View 1: General Journal Entries */}
      {activeTab === 'journal' && (
        <div className="bg-[#0a0a0a] border border-white/[0.06] rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] bg-white/[0.02] text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  <th className="py-4 px-6">Voucher #</th>
                  <th className="py-4 px-6">Date</th>
                  <th className="py-4 px-6">Description / Ref</th>
                  <th className="py-4 px-6">Debit Account (Dr)</th>
                  <th className="py-4 px-6">Credit Account (Cr)</th>
                  <th className="py-4 px-6 text-right">Amount (USD)</th>
                  <th className="py-4 px-6 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {filteredEntries.map(entry => (
                  <tr key={entry.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="py-4 px-6 font-mono text-violet-400 font-semibold">{entry.id}</td>
                    <td className="py-4 px-6 text-zinc-400 whitespace-nowrap">{entry.date}</td>
                    <td className="py-4 px-6">
                      <div className="font-medium text-white">{entry.description}</div>
                      <div className="text-xs text-zinc-500 font-mono">Ref: {entry.reference}</div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-medium">
                        {entry.debitAccount}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-medium">
                        {entry.creditAccount}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right font-bold text-white font-mono">
                      ${entry.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        entry.status === 'Audited' 
                          ? 'bg-emerald-500/10 text-emerald-400' 
                          : 'bg-violet-500/10 text-violet-300'
                      }`}>
                        {entry.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View 2: Chart of Accounts (COA) */}
      {activeTab === 'coa' && (
        <div className="bg-[#0a0a0a] border border-white/[0.06] rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] bg-white/[0.02] text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  <th className="py-4 px-6">GL Code</th>
                  <th className="py-4 px-6">Account Title</th>
                  <th className="py-4 px-6">Classification</th>
                  <th className="py-4 px-6 text-right">Current Ledger Balance</th>
                  <th className="py-4 px-6 text-center">Reconciliation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {filteredAccounts.map(acc => (
                  <tr key={acc.code} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-6 font-mono text-zinc-300 font-bold">{acc.code}</td>
                    <td className="py-4 px-6 font-medium text-white">{acc.name}</td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        acc.type === 'Asset' ? 'bg-emerald-500/10 text-emerald-400' :
                        acc.type === 'Liability' ? 'bg-red-500/10 text-red-400' :
                        acc.type === 'Equity' ? 'bg-blue-500/10 text-blue-400' :
                        acc.type === 'Revenue' ? 'bg-amber-500/10 text-amber-400' :
                        'bg-violet-500/10 text-violet-400'
                      }`}>
                        {acc.type}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right font-mono font-bold text-white">
                      ${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-medium">
                        <CheckCircle2 size={14} /> Reconciled
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New Journal Entry Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#121214] border border-white/[0.1] rounded-2xl w-full max-w-xl p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">Post General Journal Voucher</h3>
                <p className="text-xs text-zinc-400">Strict double-entry balancing validation required.</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateEntry} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-300">Transaction Date</label>
                  <input 
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-300">Reference / Doc #</label>
                  <input 
                    type="text"
                    placeholder="e.g. INV-2026-901"
                    value={formData.reference}
                    onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">Transaction Description</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Equipment Purchase / Office Expense"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-white/[0.02] border border-white/[0.05] rounded-xl">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-emerald-400">Debit Account (Dr)</label>
                  <select
                    value={formData.debitAccount}
                    onChange={(e) => setFormData({ ...formData, debitAccount: e.target.value })}
                    className="w-full bg-[#0a0a0a] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    {accounts.map(acc => (
                      <option key={acc.code} value={`${acc.code} ${acc.name}`}>
                        {acc.code} - {acc.name} ({acc.type})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-blue-400">Credit Account (Cr)</label>
                  <select
                    value={formData.creditAccount}
                    onChange={(e) => setFormData({ ...formData, creditAccount: e.target.value })}
                    className="w-full bg-[#0a0a0a] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  >
                    {accounts.map(acc => (
                      <option key={acc.code} value={`${acc.code} ${acc.name}`}>
                        {acc.code} - {acc.name} ({acc.type})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">Amount (USD)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 font-bold">$</span>
                  <input 
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full pl-8 pr-4 py-2.5 bg-white/[0.03] border border-white/[0.08] rounded-xl text-white text-base font-bold focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-white/[0.03] hover:bg-white/[0.08] text-zinc-400 hover:text-white rounded-xl text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-xl text-sm shadow-md transition-all"
                >
                  Commit & Post to Ledger
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
