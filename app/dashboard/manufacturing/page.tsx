// app/dashboard/manufacturing/page.tsx
'use client';

import React, { useState } from 'react';
import { 
  Factory, 
  Plus, 
  Search, 
  Layers, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  X,
  Play,
  RotateCw,
  Cpu,
  Boxes
} from 'lucide-react';

interface BOMItem {
  id: string;
  name: string;
  sku: string;
  componentsCount: number;
  estimatedCost: number;
  targetYield: string;
  status: 'Active' | 'Under Review';
}

interface WorkOrder {
  id: string;
  bomName: string;
  batchQty: number;
  scheduledDate: string;
  workCenter: string;
  status: 'Planned' | 'In-Progress' | 'QA-Check' | 'Completed';
  priority: 'Urgent' | 'Standard' | 'Low';
}

const initialBOMs: BOMItem[] = [
  { id: 'BOM-101', name: 'Industrial Drone Chassis Carbon-X', sku: 'DRN-CBX', componentsCount: 14, estimatedCost: 480.00, targetYield: '98.5%', status: 'Active' },
  { id: 'BOM-102', name: 'Smart IoT Gateway Router v3', sku: 'IOT-GTW3', componentsCount: 22, estimatedCost: 112.50, targetYield: '99.2%', status: 'Active' },
  { id: 'BOM-103', name: 'High-Torque Electric Motor 48V', sku: 'MTR-48V', componentsCount: 9, estimatedCost: 265.00, targetYield: '97.0%', status: 'Active' },
  { id: 'BOM-104', name: 'Lithium Battery Pack 20Ah', sku: 'BAT-20AH', componentsCount: 16, estimatedCost: 195.00, targetYield: '96.8%', status: 'Under Review' },
];

const initialWorkOrders: WorkOrder[] = [
  { id: 'WO-2026-041', bomName: 'Industrial Drone Chassis Carbon-X', batchQty: 150, scheduledDate: '2026-05-04', workCenter: 'Assembly Line Alpha', status: 'In-Progress', priority: 'Urgent' },
  { id: 'WO-2026-042', bomName: 'Smart IoT Gateway Router v3', batchQty: 500, scheduledDate: '2026-05-06', workCenter: 'SMT Surface Mount 02', status: 'QA-Check', priority: 'Standard' },
  { id: 'WO-2026-043', bomName: 'High-Torque Electric Motor 48V', batchQty: 80, scheduledDate: '2026-05-08', workCenter: 'Winding & Coil Station', status: 'Planned', priority: 'Standard' },
  { id: 'WO-2026-044', bomName: 'Industrial Drone Chassis Carbon-X', batchQty: 200, scheduledDate: '2026-04-28', workCenter: 'Assembly Line Alpha', status: 'Completed', priority: 'Low' },
];

export default function ManufacturingPage() {
  const [boms, setBoms] = useState<BOMItem[]>(initialBOMs);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(initialWorkOrders);
  const [activeTab, setActiveTab] = useState<'orders' | 'boms'>('orders');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal for new Work Order
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    bomName: initialBOMs[0].name,
    batchQty: '100',
    scheduledDate: new Date().toISOString().split('T')[0],
    workCenter: 'Assembly Line Alpha',
    priority: 'Standard' as WorkOrder['priority'],
  });

  const handleCreateWorkOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const newOrder: WorkOrder = {
      id: `WO-2026-0${workOrders.length + 45}`,
      bomName: formData.bomName,
      batchQty: parseInt(formData.batchQty) || 50,
      scheduledDate: formData.scheduledDate,
      workCenter: formData.workCenter,
      status: 'Planned',
      priority: formData.priority,
    };
    setWorkOrders([newOrder, ...workOrders]);
    setIsModalOpen(false);
  };

  const advanceStatus = (id: string) => {
    setWorkOrders(prev => prev.map(wo => {
      if (wo.id === id) {
        if (wo.status === 'Planned') return { ...wo, status: 'In-Progress' };
        if (wo.status === 'In-Progress') return { ...wo, status: 'QA-Check' };
        if (wo.status === 'QA-Check') return { ...wo, status: 'Completed' };
      }
      return wo;
    }));
  };

  return (
    <div className="space-y-8 fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-white tracking-tight">Manufacturing & Production (BOM)</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20">
              MES Live
            </span>
          </div>
          <p className="text-zinc-400 text-sm mt-1">
            Shop floor work orders, Bill of Materials (BOM) explosion, assembly work centers & manufacturing yields.
          </p>
        </div>

        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-sm font-medium shadow-[0_0_15px_rgba(245,158,11,0.3)] flex items-center gap-2 transition-all"
        >
          <Plus size={16} /> Release Work Order
        </button>
      </div>

      {/* Production KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-zinc-400">Active Work Orders</span>
            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <Factory size={16} />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-white">
            {workOrders.filter(w => w.status !== 'Completed').length} Orders
          </h3>
          <p className="text-xs text-amber-400 mt-1">On shop floor stations</p>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-zinc-400">Finished Units Output</span>
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 size={16} />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-white">1,240 Units</h3>
          <p className="text-xs text-zinc-500 mt-1">This operational cycle</p>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-zinc-400">Overall Yield Rate</span>
            <span className="p-1.5 rounded-lg bg-violet-500/10 text-violet-400">
              <Cpu size={16} />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-white">98.4%</h3>
          <p className="text-xs text-emerald-400 mt-1">0.6% scrap tolerance</p>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-zinc-400">BOM Definitions</span>
            <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
              <Boxes size={16} />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-white">{boms.length} Active</h3>
          <p className="text-xs text-zinc-500 mt-1">Multilevel assemblies</p>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'orders'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white bg-white/[0.02]'
            }`}
          >
            Work Orders ({workOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('boms')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'boms'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white bg-white/[0.02]'
            }`}
          >
            Bill of Materials ({boms.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input 
            type="text"
            placeholder="Search orders or assemblies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#0a0a0a] border border-white/[0.08] rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Work Orders List */}
      {activeTab === 'orders' && (
        <div className="bg-[#0a0a0a] border border-white/[0.06] rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] bg-white/[0.02] text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  <th className="py-4 px-6">Work Order #</th>
                  <th className="py-4 px-6">Product / Assembly</th>
                  <th className="py-4 px-6">Batch Qty</th>
                  <th className="py-4 px-6">Work Center Station</th>
                  <th className="py-4 px-6">Due Date</th>
                  <th className="py-4 px-6">Priority</th>
                  <th className="py-4 px-6">Stage</th>
                  <th className="py-4 px-6 text-right">Workflow Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {workOrders.map(wo => (
                  <tr key={wo.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-6 font-mono text-amber-400 font-bold">{wo.id}</td>
                    <td className="py-4 px-6 font-medium text-white">{wo.bomName}</td>
                    <td className="py-4 px-6 font-mono font-bold text-zinc-200">{wo.batchQty} units</td>
                    <td className="py-4 px-6 text-zinc-400">{wo.workCenter}</td>
                    <td className="py-4 px-6 text-zinc-400">{wo.scheduledDate}</td>
                    <td className="py-4 px-6">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                        wo.priority === 'Urgent' ? 'bg-red-500/10 text-red-400' : 'bg-white/[0.05] text-zinc-400'
                      }`}>
                        {wo.priority}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        wo.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400' :
                        wo.status === 'QA-Check' ? 'bg-blue-500/10 text-blue-400' :
                        wo.status === 'In-Progress' ? 'bg-amber-500/10 text-amber-400' :
                        'bg-zinc-800 text-zinc-400'
                      }`}>
                        {wo.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      {wo.status !== 'Completed' ? (
                        <button
                          onClick={() => advanceStatus(wo.id)}
                          className="px-3 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1"
                        >
                          <Play size={12} />
                          {wo.status === 'Planned' ? 'Start Run' : wo.status === 'In-Progress' ? 'Submit QA' : 'Pass QA'}
                        </button>
                      ) : (
                        <span className="text-xs text-emerald-400 font-semibold inline-flex items-center gap-1">
                          <CheckCircle2 size={14} /> Completed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* BOM View */}
      {activeTab === 'boms' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {boms.map(bom => (
            <div key={bom.id} className="bg-[#0a0a0a] border border-white/[0.06] rounded-2xl p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-xs text-amber-400 font-bold">{bom.id}</span>
                  <h4 className="text-base font-bold text-white mt-0.5">{bom.name}</h4>
                  <p className="text-xs text-zinc-500 font-mono">Assembly SKU: {bom.sku}</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400">
                  {bom.status}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 p-3 bg-white/[0.02] border border-white/[0.04] rounded-xl text-center">
                <div>
                  <p className="text-xs text-zinc-500">Components</p>
                  <p className="text-sm font-bold text-white">{bom.componentsCount} items</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Cost / Unit</p>
                  <p className="text-sm font-bold text-amber-400">${bom.estimatedCost.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Target Yield</p>
                  <p className="text-sm font-bold text-emerald-400">{bom.targetYield}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Work Order Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#121214] border border-white/[0.1] rounded-2xl w-full max-w-lg p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <h3 className="text-lg font-bold text-white">Release Work Order to Shop Floor</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateWorkOrder} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Target BOM Assembly</label>
                <select
                  value={formData.bomName}
                  onChange={(e) => setFormData({ ...formData, bomName: e.target.value })}
                  className="w-full bg-[#0a0a0a] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white"
                >
                  {boms.map(b => (
                    <option key={b.id} value={b.name}>{b.name} ({b.sku})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300">Production Batch Qty</label>
                  <input 
                    type="number"
                    required
                    value={formData.batchQty}
                    onChange={(e) => setFormData({ ...formData, batchQty: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300">Target Date</label>
                  <input 
                    type="date"
                    required
                    value={formData.scheduledDate}
                    onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Assigned Work Center Station</label>
                <input 
                  type="text"
                  value={formData.workCenter}
                  onChange={(e) => setFormData({ ...formData, workCenter: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white"
                />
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
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl text-sm"
                >
                  Authorize Work Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
