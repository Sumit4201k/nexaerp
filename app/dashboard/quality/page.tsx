// app/dashboard/quality/page.tsx
'use client';

import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Plus, 
  Search, 
  Wrench, 
  CheckCircle2, 
  AlertTriangle, 
  X,
  Clock,
  Activity,
  Layers
} from 'lucide-react';

interface AssetMaintenance {
  id: string;
  assetName: string;
  category: string;
  location: string;
  lastService: string;
  nextService: string;
  technician: string;
  healthScore: number;
  status: 'Operational' | 'Maintenance Due' | 'Under Repair';
}

interface QAInspection {
  id: string;
  batchNumber: string;
  itemInspected: string;
  inspector: string;
  date: string;
  defectsCount: number;
  result: 'Passed' | 'Rejected' | 'Conditional Pass';
}

const initialAssets: AssetMaintenance[] = [
  { id: 'AST-01', assetName: '5-Axis CNC Milling Center Haas VF-4', category: 'Machinery', location: 'Assembly Bay 1', lastService: '2026-04-10', nextService: '2026-06-10', technician: 'Alex Rivera', healthScore: 94, status: 'Operational' },
  { id: 'AST-02', assetName: 'Heavy Duty Freightliner Truck NY-104', category: 'Fleet', location: 'Dispatch Yard B', lastService: '2026-03-15', nextService: '2026-05-15', technician: 'Marcus Vance', healthScore: 82, status: 'Maintenance Due' },
  { id: 'AST-03', assetName: 'Cleanroom Hepa Air Filtration System', category: 'Facility', location: 'Lab Sector 4', lastService: '2026-04-20', nextService: '2026-07-20', technician: 'Sarah Jenkins', healthScore: 98, status: 'Operational' },
  { id: 'AST-04', assetName: 'SMT Automated Pick & Place Robot', category: 'Electronics', location: 'Station 02', lastService: '2026-04-28', nextService: '2026-05-05', technician: 'David Kim', healthScore: 68, status: 'Under Repair' },
];

const initialInspections: QAInspection[] = [
  { id: 'QA-2026-801', batchNumber: 'BATCH-DRN-101', itemInspected: 'Industrial Drone Carbon Chassis', inspector: 'Elena Rostova', date: '2026-05-02', defectsCount: 0, result: 'Passed' },
  { id: 'QA-2026-802', batchNumber: 'BATCH-IOT-204', itemInspected: 'Smart IoT Gateway PCB Board', inspector: 'David Kim', date: '2026-05-01', defectsCount: 3, result: 'Conditional Pass' },
  { id: 'QA-2026-803', batchNumber: 'BATCH-MTR-091', itemInspected: '48V High-Torque Motor Housing', inspector: 'Elena Rostova', date: '2026-04-29', defectsCount: 8, result: 'Rejected' },
];

export default function QualityPage() {
  const [assets, setAssets] = useState<AssetMaintenance[]>(initialAssets);
  const [inspections, setInspections] = useState<QAInspection[]>(initialInspections);
  const [activeTab, setActiveTab] = useState<'assets' | 'inspections'>('assets');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal for new inspection
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    batchNumber: '',
    itemInspected: '',
    inspector: 'Elena Rostova',
    defectsCount: '0',
    result: 'Passed' as QAInspection['result'],
  });

  const handleCreateInspection = (e: React.FormEvent) => {
    e.preventDefault();
    const newQA: QAInspection = {
      id: `QA-2026-80${inspections.length + 4}`,
      batchNumber: formData.batchNumber || `BATCH-${Math.floor(100 + Math.random() * 900)}`,
      itemInspected: formData.itemInspected || 'Standard Assembly Unit',
      inspector: formData.inspector,
      date: new Date().toISOString().split('T')[0],
      defectsCount: parseInt(formData.defectsCount) || 0,
      result: formData.result,
    };
    setInspections([newQA, ...inspections]);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-8 fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-white tracking-tight">Quality Assurance & Asset Maintenance</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
              ISO 9001 Compliant
            </span>
          </div>
          <p className="text-zinc-400 text-sm mt-1">
            Plant machinery telemetry, preventive maintenance schedules & QA product defect inspections.
          </p>
        </div>

        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-medium shadow-[0_0_15px_rgba(16,185,129,0.3)] flex items-center gap-2 transition-all"
        >
          <Plus size={16} /> Record QA Inspection
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-zinc-400">Overall Plant Health</span>
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Activity size={16} />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-white">91.5%</h3>
          <p className="text-xs text-emerald-400 mt-1">Telemetry uptime score</p>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-zinc-400">Active Machinery Monitored</span>
            <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
              <Wrench size={16} />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-white">{assets.length} Units</h3>
          <p className="text-xs text-zinc-500 mt-1">Across 3 industrial facilities</p>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-zinc-400">QA Pass Ratio</span>
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 size={16} />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-white">97.6%</h3>
          <p className="text-xs text-emerald-400 mt-1">First-pass quality yield</p>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-zinc-400">Maintenance Attention</span>
            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <AlertTriangle size={16} />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-amber-400">
            {assets.filter(a => a.status !== 'Operational').length} Assets
          </h3>
          <p className="text-xs text-zinc-500 mt-1">Scheduled for servicing</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-white/[0.06] pb-4">
        <button
          onClick={() => setActiveTab('assets')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            activeTab === 'assets'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-zinc-400 hover:text-white bg-white/[0.02]'
          }`}
        >
          Machinery & Asset Telematics ({assets.length})
        </button>
        <button
          onClick={() => setActiveTab('inspections')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            activeTab === 'inspections'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-zinc-400 hover:text-white bg-white/[0.02]'
          }`}
        >
          QA Inspection Audits ({inspections.length})
        </button>
      </div>

      {/* Assets Grid */}
      {activeTab === 'assets' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {assets.map(ast => (
            <div key={ast.id} className="bg-[#0a0a0a] border border-white/[0.06] rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-mono text-xs text-emerald-400 font-bold">{ast.id}</span>
                  <h4 className="text-base font-bold text-white mt-0.5">{ast.assetName}</h4>
                  <p className="text-xs text-zinc-400">{ast.category} • Location: <strong className="text-zinc-200">{ast.location}</strong></p>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  ast.status === 'Operational' ? 'bg-emerald-500/10 text-emerald-400' :
                  ast.status === 'Maintenance Due' ? 'bg-amber-500/10 text-amber-400' :
                  'bg-red-500/10 text-red-400'
                }`}>
                  {ast.status}
                </span>
              </div>

              {/* Health Score Meter */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Health Index</span>
                  <span className="text-white font-bold">{ast.healthScore}%</span>
                </div>
                <div className="w-full h-2 bg-white/[0.05] rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${
                      ast.healthScore > 85 ? 'bg-emerald-500' : ast.healthScore > 70 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${ast.healthScore}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/[0.04] text-center text-xs">
                <div>
                  <p className="text-zinc-500">Last Serviced</p>
                  <p className="font-semibold text-zinc-300 mt-0.5">{ast.lastService}</p>
                </div>
                <div>
                  <p className="text-zinc-500">Next Due</p>
                  <p className="font-semibold text-zinc-300 mt-0.5">{ast.nextService}</p>
                </div>
                <div>
                  <p className="text-zinc-500">Lead Tech</p>
                  <p className="font-semibold text-zinc-300 mt-0.5">{ast.technician}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Inspections Table */}
      {activeTab === 'inspections' && (
        <div className="bg-[#0a0a0a] border border-white/[0.06] rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] bg-white/[0.02] text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  <th className="py-4 px-6">QA Audit #</th>
                  <th className="py-4 px-6">Batch Identifier</th>
                  <th className="py-4 px-6">Inspected Assembly / Item</th>
                  <th className="py-4 px-6">Certified Inspector</th>
                  <th className="py-4 px-6">Date</th>
                  <th className="py-4 px-6 text-center">Defects Found</th>
                  <th className="py-4 px-6 text-center">Audit Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {inspections.map(qa => (
                  <tr key={qa.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-6 font-mono text-emerald-400 font-bold">{qa.id}</td>
                    <td className="py-4 px-6 font-mono text-zinc-300">{qa.batchNumber}</td>
                    <td className="py-4 px-6 font-medium text-white">{qa.itemInspected}</td>
                    <td className="py-4 px-6 text-zinc-300">{qa.inspector}</td>
                    <td className="py-4 px-6 text-zinc-400">{qa.date}</td>
                    <td className="py-4 px-6 text-center font-mono font-bold text-white">{qa.defectsCount}</td>
                    <td className="py-4 px-6 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        qa.result === 'Passed' ? 'bg-emerald-500/10 text-emerald-400' :
                        qa.result === 'Conditional Pass' ? 'bg-amber-500/10 text-amber-400' :
                        'bg-red-500/10 text-red-400'
                      }`}>
                        {qa.result}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New QA Inspection Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#121214] border border-white/[0.1] rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <h3 className="text-lg font-bold text-white">Record Batch Quality Inspection</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateInspection} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Production Batch Number</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. BATCH-DRN-109"
                  value={formData.batchNumber}
                  onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Item / Material Inspected</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. High-Torque Motor Housing"
                  value={formData.itemInspected}
                  onChange={(e) => setFormData({ ...formData, itemInspected: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300">Inspector</label>
                  <input 
                    type="text"
                    required
                    value={formData.inspector}
                    onChange={(e) => setFormData({ ...formData, inspector: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300">Defects Count</label>
                  <input 
                    type="number"
                    min="0"
                    required
                    value={formData.defectsCount}
                    onChange={(e) => setFormData({ ...formData, defectsCount: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Final Audit Verdict</label>
                <select
                  value={formData.result}
                  onChange={(e) => setFormData({ ...formData, result: e.target.value as any })}
                  className="w-full bg-[#0a0a0a] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white"
                >
                  <option value="Passed">Passed (100% Acceptable)</option>
                  <option value="Conditional Pass">Conditional Pass (Minor cosmetic rework)</option>
                  <option value="Rejected">Rejected (Scrap / Return to Vendor)</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-white/[0.04] text-zinc-300 rounded-xl text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-sm shadow-md"
                >
                  Authorize QA Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
