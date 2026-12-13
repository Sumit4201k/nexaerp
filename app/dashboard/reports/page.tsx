// app/dashboard/reports/page.tsx
'use client';

import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  PieChart, 
  Calendar, 
  Download, 
  ArrowUpRight, 
  DollarSign, 
  Package, 
  Users, 
  CreditCard,
  FileSpreadsheet,
  Printer
} from 'lucide-react';

interface MonthlyData {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
}

const financialTrend: MonthlyData[] = [
  { month: 'Nov', revenue: 94000, expenses: 58000, profit: 36000 },
  { month: 'Dec', revenue: 142000, expenses: 84000, profit: 58000 },
  { month: 'Jan', revenue: 118000, expenses: 71000, profit: 47000 },
  { month: 'Feb', revenue: 135000, expenses: 76000, profit: 59000 },
  { month: 'Mar', revenue: 165000, expenses: 92000, profit: 73000 },
  { month: 'Apr', revenue: 184520, expenses: 98000, profit: 86520 },
];

const categorySales = [
  { category: 'Enterprise Hardware & Servers', share: 38, amount: '$70,117', color: 'bg-violet-500' },
  { category: 'Industrial & Robotics Assemblies', share: 26, amount: '$47,975', color: 'bg-indigo-500' },
  { category: 'Peripherals & Accessories', share: 20, amount: '$36,904', color: 'bg-fuchsia-500' },
  { category: 'Professional Cloud Services', share: 16, amount: '$29,524', color: 'bg-emerald-500' },
];

export default function ReportsPage() {
  const [timeRange, setTimeRange] = useState<'30D' | '90D' | 'YTD' | '1Y'>('30D');

  const maxRevenue = Math.max(...financialTrend.map(d => d.revenue));

  const exportCSV = () => {
    const headers = 'Month,Revenue,Expenses,NetProfit\n';
    const rows = financialTrend.map(d => `${d.month},${d.revenue},${d.expenses},${d.profit}`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ModernERP_Financial_Report_${timeRange}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-white tracking-tight">Executive Analytics & Reports</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-500/10 text-violet-300 border border-violet-500/20">
              Live BI Engine
            </span>
          </div>
          <p className="text-zinc-400 text-sm mt-1">
            Audited financial ratios, cross-department P&L, sales segmentation & inventory turnover.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Time Filter Pills */}
          <div className="bg-[#0a0a0a] border border-white/[0.08] p-1 rounded-xl flex items-center gap-1">
            {(['30D', '90D', 'YTD', '1Y'] as const).map(period => (
              <button
                key={period}
                onClick={() => setTimeRange(period)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  timeRange === period 
                    ? 'bg-violet-600 text-white shadow-md' 
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {period}
              </button>
            ))}
          </div>

          <button 
            onClick={exportCSV}
            className="flex items-center gap-2 px-3.5 py-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-white text-xs font-semibold rounded-xl transition-all shadow-sm"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* Financial Health Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <span className="text-xs font-medium text-zinc-400">Total Fiscal Revenue</span>
          <h3 className="text-2xl font-bold text-white mt-1">$838,520</h3>
          <p className="text-xs text-emerald-400 mt-1 flex items-center gap-1 font-semibold">
            <ArrowUpRight size={14} /> +22.4% vs previous cycle
          </p>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <span className="text-xs font-medium text-zinc-400">Net Operating Profit</span>
          <h3 className="text-2xl font-bold text-violet-400 mt-1">$359,520</h3>
          <p className="text-xs text-zinc-400 mt-1">42.8% Average Operating Margin</p>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <span className="text-xs font-medium text-zinc-400">Gross Margin Ratio</span>
          <h3 className="text-2xl font-bold text-white mt-1">64.2%</h3>
          <p className="text-xs text-emerald-400 mt-1 flex items-center gap-1 font-semibold">
            <ArrowUpRight size={14} /> +3.1% pricing optimization
          </p>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <span className="text-xs font-medium text-zinc-400">Inventory Turnover Ratio</span>
          <h3 className="text-2xl font-bold text-white mt-1">8.4x / yr</h3>
          <p className="text-xs text-zinc-400 mt-1">Healthy working capital velocity</p>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left 7 Columns: Financial Revenue & Profit Bar Visualizer */}
        <div className="lg:col-span-7 bg-[#0a0a0a] border border-white/[0.06] rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-white flex items-center gap-2">
                <TrendingUp size={18} className="text-violet-400" /> Revenue vs. Operating Expenses
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">Monthly consolidated fiscal comparison (USD)</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-zinc-300">
                <span className="w-2.5 h-2.5 rounded-full bg-violet-500" /> Revenue
              </span>
              <span className="flex items-center gap-1.5 text-zinc-400">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-600" /> Expenses
              </span>
            </div>
          </div>

          {/* Dynamic SVG/CSS Bar Chart */}
          <div className="h-64 flex items-end justify-between gap-3 pt-6 px-2">
            {financialTrend.map(d => {
              const revHeight = (d.revenue / maxRevenue) * 100;
              const expHeight = (d.expenses / maxRevenue) * 100;

              return (
                <div key={d.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <div className="text-[11px] font-mono text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    ${(d.revenue / 1000).toFixed(0)}k
                  </div>
                  <div className="w-full max-w-[48px] flex items-end justify-center gap-1.5 h-44">
                    {/* Revenue Bar */}
                    <div 
                      className="w-1/2 bg-gradient-to-t from-violet-700 to-violet-500 rounded-t-lg transition-all duration-500 hover:brightness-125"
                      style={{ height: `${revHeight}%` }}
                      title={`Revenue: $${d.revenue.toLocaleString()}`}
                    />
                    {/* Expense Bar */}
                    <div 
                      className="w-1/2 bg-zinc-700 hover:bg-zinc-600 rounded-t-lg transition-all duration-500"
                      style={{ height: `${expHeight}%` }}
                      title={`Expenses: $${d.expenses.toLocaleString()}`}
                    />
                  </div>
                  <span className="text-xs font-semibold text-zinc-400 group-hover:text-white transition-colors">
                    {d.month}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 5 Columns: Sales Segmentation by Product Line */}
        <div className="lg:col-span-5 bg-[#0a0a0a] border border-white/[0.06] rounded-2xl p-6 shadow-xl space-y-6">
          <div>
            <h3 className="font-semibold text-white flex items-center gap-2">
              <PieChart size={18} className="text-fuchsia-400" /> Revenue by Product Line
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">Contribution to total commercial turnover</p>
          </div>

          {/* Segmentation breakdown rows */}
          <div className="space-y-4">
            {categorySales.map(cat => (
              <div key={cat.category} className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-zinc-200">{cat.category}</span>
                  <span className="font-mono text-white font-bold">{cat.amount} ({cat.share}%)</span>
                </div>
                <div className="w-full h-2 bg-white/[0.05] rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${cat.color} rounded-full transition-all duration-500`}
                    style={{ width: `${cat.share}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-white/[0.05] flex items-center justify-between text-xs text-zinc-400">
            <span>Overall Product Margin:</span>
            <span className="text-emerald-400 font-bold">58.4% Net Yield</span>
          </div>
        </div>

      </div>
    </div>
  );
}