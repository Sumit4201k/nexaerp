// app/dashboard/logistics/page.tsx
'use client';

import React, { useState } from 'react';
import { 
  Navigation, 
  Truck, 
  Plus, 
  Search, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  X,
  ArrowRight,
  ShieldAlert,
  Fuel
} from 'lucide-react';

interface Shipment {
  id: string;
  trackingNumber: string;
  destination: string;
  recipient: string;
  carrier: string;
  driver: string;
  weightKg: number;
  status: 'Manifested' | 'In Transit' | 'Out for Delivery' | 'Delivered';
  eta: string;
}

interface FleetVehicle {
  plateNumber: string;
  model: string;
  driver: string;
  capacityTon: number;
  fuelLevel: number;
  status: 'On Route' | 'Available' | 'Service Due';
}

const initialShipments: Shipment[] = [
  { id: 'SHP-901', trackingNumber: 'TRK-US-89123', destination: 'Chicago Logistics Hub, IL', recipient: 'Midwest Wholesalers', carrier: 'Fleet Truck #04', driver: 'Marcus Vance', weightKg: 1450, status: 'In Transit', eta: '2026-05-04 14:00' },
  { id: 'SHP-902', trackingNumber: 'TRK-US-89124', destination: 'Austin Distribution Depot, TX', recipient: 'Lone Star Electronics', carrier: 'Fleet Van #02', driver: 'David Miller', weightKg: 380, status: 'Out for Delivery', eta: '2026-05-02 18:30' },
  { id: 'SHP-903', trackingNumber: 'TRK-US-89125', destination: 'Seattle Seaport Terminal, WA', recipient: 'Pacific Rim Importers', carrier: 'Freight Container #11', driver: 'Elena Rostova', weightKg: 4200, status: 'Manifested', eta: '2026-05-08 09:00' },
  { id: 'SHP-904', trackingNumber: 'TRK-US-89122', destination: 'New York Central Hub, NY', recipient: 'Metro Retail Outlets', carrier: 'Fleet Truck #01', driver: 'John Doe', weightKg: 850, status: 'Delivered', eta: '2026-05-01 11:15' },
];

const initialFleet: FleetVehicle[] = [
  { plateNumber: 'NY-TRK-104', model: 'Freightliner Cascadia 2024', driver: 'Marcus Vance', capacityTon: 18, fuelLevel: 82, status: 'On Route' },
  { plateNumber: 'TX-VAN-202', model: 'Mercedes Sprinter Cargo', driver: 'David Miller', capacityTon: 3.5, fuelLevel: 65, status: 'On Route' },
  { plateNumber: 'WA-TRK-308', model: 'Volvo VNL 860 Sleeper', driver: 'Elena Rostova', capacityTon: 22, fuelLevel: 95, status: 'Available' },
  { plateNumber: 'CA-VAN-401', model: 'Ford E-Transit Electric', driver: 'Pending Assign', capacityTon: 2.8, fuelLevel: 40, status: 'Service Due' },
];

export default function LogisticsPage() {
  const [shipments, setShipments] = useState<Shipment[]>(initialShipments);
  const [fleet, setFleet] = useState<FleetVehicle[]>(initialFleet);
  const [activeTab, setActiveTab] = useState<'shipments' | 'fleet'>('shipments');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal for new shipment
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    recipient: '',
    destination: '',
    carrier: 'Fleet Truck #04',
    driver: 'Marcus Vance',
    weightKg: '500',
    eta: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 16).replace('T', ' '),
  });

  const handleCreateShipment = (e: React.FormEvent) => {
    e.preventDefault();
    const newShp: Shipment = {
      id: `SHP-90${shipments.length + 5}`,
      trackingNumber: `TRK-US-${Math.floor(10000 + Math.random() * 90000)}`,
      destination: formData.destination,
      recipient: formData.recipient,
      carrier: formData.carrier,
      driver: formData.driver,
      weightKg: parseFloat(formData.weightKg) || 250,
      status: 'Manifested',
      eta: formData.eta,
    };
    setShipments([newShp, ...shipments]);
    setIsModalOpen(false);
  };

  const advanceShipment = (id: string) => {
    setShipments(shipments.map(s => {
      if (s.id === id) {
        if (s.status === 'Manifested') return { ...s, status: 'In Transit' };
        if (s.status === 'In Transit') return { ...s, status: 'Out for Delivery' };
        if (s.status === 'Out for Delivery') return { ...s, status: 'Delivered' };
      }
      return s;
    }));
  };

  return (
    <div className="space-y-8 fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-white tracking-tight">Logistics & Fleet Management</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
              GPS Dispatched
            </span>
          </div>
          <p className="text-zinc-400 text-sm mt-1">
            Waybill tracking, carrier manifests, vehicle telematics & nationwide route delivery status.
          </p>
        </div>

        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-sm font-medium shadow-[0_0_15px_rgba(6,182,212,0.3)] flex items-center gap-2 transition-all"
        >
          <Plus size={16} /> Dispatch New Shipment
        </button>
      </div>

      {/* Logistics KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-zinc-400">Active Shipments En Route</span>
            <span className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400">
              <Navigation size={16} />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-white">
            {shipments.filter(s => s.status !== 'Delivered').length} In Transit
          </h3>
          <p className="text-xs text-cyan-400 mt-1">Real-time GPS ping active</p>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-zinc-400">Total Freight Dispatched</span>
            <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
              <Truck size={16} />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-white">
            {(shipments.reduce((sum, s) => sum + s.weightKg, 0) / 1000).toFixed(1)} Tons
          </h3>
          <p className="text-xs text-zinc-500 mt-1">Across heavy vehicle fleet</p>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-zinc-400">On-Time Arrival Rate</span>
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 size={16} />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-white">99.1%</h3>
          <p className="text-xs text-emerald-400 mt-1">Industry benchmark top 5%</p>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.05] p-5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-zinc-400">Fleet Availability</span>
            <span className="p-1.5 rounded-lg bg-violet-500/10 text-violet-400">
              <Fuel size={16} />
            </span>
          </div>
          <h3 className="text-2xl font-bold text-white">
            {fleet.filter(f => f.status === 'Available' || f.status === 'On Route').length} / {fleet.length} Units
          </h3>
          <p className="text-xs text-zinc-500 mt-1">1 scheduled for routine service</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-white/[0.06] pb-4">
        <button
          onClick={() => setActiveTab('shipments')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            activeTab === 'shipments'
              ? 'bg-cyan-600 text-white shadow-md'
              : 'text-zinc-400 hover:text-white bg-white/[0.02]'
          }`}
        >
          Consignment Shipments ({shipments.length})
        </button>
        <button
          onClick={() => setActiveTab('fleet')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            activeTab === 'fleet'
              ? 'bg-cyan-600 text-white shadow-md'
              : 'text-zinc-400 hover:text-white bg-white/[0.02]'
          }`}
        >
          Fleet Telematics & Vehicles ({fleet.length})
        </button>
      </div>

      {/* Shipments Table */}
      {activeTab === 'shipments' && (
        <div className="bg-[#0a0a0a] border border-white/[0.06] rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] bg-white/[0.02] text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  <th className="py-4 px-6">Tracking #</th>
                  <th className="py-4 px-6">Recipient & Destination</th>
                  <th className="py-4 px-6">Assigned Carrier & Driver</th>
                  <th className="py-4 px-6">Weight</th>
                  <th className="py-4 px-6">Est. Delivery (ETA)</th>
                  <th className="py-4 px-6 text-center">Status</th>
                  <th className="py-4 px-6 text-right">Update Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {shipments.map(s => (
                  <tr key={s.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-6 font-mono text-cyan-400 font-bold">{s.trackingNumber}</td>
                    <td className="py-4 px-6">
                      <div className="font-semibold text-white">{s.recipient}</div>
                      <div className="text-xs text-zinc-400 flex items-center gap-1 mt-0.5">
                        <MapPin size={12} className="text-zinc-500" /> {s.destination}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-white font-medium">{s.carrier}</div>
                      <div className="text-xs text-zinc-500">Driver: {s.driver}</div>
                    </td>
                    <td className="py-4 px-6 font-mono text-zinc-300">{s.weightKg} kg</td>
                    <td className="py-4 px-6 text-zinc-400 whitespace-nowrap">{s.eta}</td>
                    <td className="py-4 px-6 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        s.status === 'Delivered' ? 'bg-emerald-500/10 text-emerald-400' :
                        s.status === 'Out for Delivery' ? 'bg-amber-500/10 text-amber-400' :
                        s.status === 'In Transit' ? 'bg-cyan-500/10 text-cyan-400' :
                        'bg-zinc-800 text-zinc-400'
                      }`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      {s.status !== 'Delivered' ? (
                        <button
                          onClick={() => advanceShipment(s.id)}
                          className="px-3 py-1 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1"
                        >
                          {s.status === 'Manifested' ? 'Depart Hub' : s.status === 'In Transit' ? 'Out for Delivery' : 'Mark Delivered'}
                          <ArrowRight size={12} />
                        </button>
                      ) : (
                        <span className="text-xs text-emerald-400 font-semibold inline-flex items-center gap-1">
                          <CheckCircle2 size={14} /> Delivered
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

      {/* Fleet Vehicles View */}
      {activeTab === 'fleet' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {fleet.map(v => (
            <div key={v.plateNumber} className="bg-[#0a0a0a] border border-white/[0.06] rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-mono text-xs text-cyan-400 font-bold">{v.plateNumber}</span>
                  <h4 className="text-lg font-bold text-white mt-0.5">{v.model}</h4>
                  <p className="text-xs text-zinc-400">Assigned Driver: <strong className="text-zinc-200">{v.driver}</strong></p>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  v.status === 'Available' ? 'bg-emerald-500/10 text-emerald-400' :
                  v.status === 'On Route' ? 'bg-cyan-500/10 text-cyan-400' :
                  'bg-red-500/10 text-red-400'
                }`}>
                  {v.status}
                </span>
              </div>

              {/* Fuel & Capacity */}
              <div className="grid grid-cols-2 gap-4 p-3 bg-white/[0.02] border border-white/[0.04] rounded-xl">
                <div>
                  <p className="text-xs text-zinc-500">Payload Capacity</p>
                  <p className="text-sm font-bold text-white">{v.capacityTon} Metric Tons</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Fuel Tank / Charge</p>
                  <p className="text-sm font-bold text-emerald-400">{v.fuelLevel}%</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dispatch Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#121214] border border-white/[0.1] rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <h3 className="text-lg font-bold text-white">Create Consignment Manifest & Dispatch</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateShipment} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Recipient / Consignee</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Apex Industrial Supplies"
                  value={formData.recipient}
                  onChange={(e) => setFormData({ ...formData, recipient: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Delivery Destination City & Address</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. 500 Industrial Pkwy, Dallas, TX"
                  value={formData.destination}
                  onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300">Assigned Fleet Vehicle</label>
                  <select
                    value={formData.carrier}
                    onChange={(e) => setFormData({ ...formData, carrier: e.target.value })}
                    className="w-full bg-[#0a0a0a] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="Fleet Truck #04">Fleet Truck #04 (Freightliner)</option>
                    <option value="Fleet Van #02">Fleet Van #02 (Sprinter)</option>
                    <option value="Freight Container #11">Freight Container #11 (Volvo)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300">Cargo Weight (kg)</label>
                  <input 
                    type="number"
                    required
                    value={formData.weightKg}
                    onChange={(e) => setFormData({ ...formData, weightKg: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white"
                  />
                </div>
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
                  className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-xl text-sm shadow-md"
                >
                  Authorize Waybill & Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
