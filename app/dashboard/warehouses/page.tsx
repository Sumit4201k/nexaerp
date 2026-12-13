// app/dashboard/warehouses/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Building2, Trash2, PackagePlus, X, Loader2 } from 'lucide-react';
import {
  getWarehouses,
  createWarehouse,
  deleteWarehouse,
  setWarehouseStock,
} from '@/app/actions/erp';

interface WarehouseRow {
  id: string;
  name: string;
  location: string | null;
  isDefault: boolean;
  stocks: {
    id: string;
    quantity: number;
    product: { id: string; name: string; sku: string };
  }[];
}

interface ProductOption {
  id: string;
  name: string;
  sku: string;
  stockCount: number;
}

export default function WarehousesPage() {
  const [warehouses, setWarehouses] = useState<WarehouseRow[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [whName, setWhName] = useState('');
  const [whLocation, setWhLocation] = useState('');

  const [stockModalWhId, setStockModalWhId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [stockQty, setStockQty] = useState('10');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getWarehouses();
      setWarehouses(res.warehouses);
      setProducts(res.products);
      if (res.products.length > 0 && !selectedProductId) {
        setSelectedProductId(res.products[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load warehouses.');
    } finally {
      setLoading(false);
    }
  }, [selectedProductId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateWarehouse = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await createWarehouse({ name: whName, location: whLocation });
      setWhName('');
      setWhLocation('');
      setIsAddOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create warehouse.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteWarehouse = async (id: string) => {
    setError('');
    try {
      await deleteWarehouse(id);
      setWarehouses((prev) => prev.filter((w) => w.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete warehouse.');
    }
  };

  const handleAllocateStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockModalWhId || !selectedProductId) return;
    setSaving(true);
    setError('');
    try {
      await setWarehouseStock({
        warehouseId: stockModalWhId,
        productId: selectedProductId,
        quantity: Number(stockQty),
      });
      setStockModalWhId(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to allocate stock.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Warehouses</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Multi-location facilities and per-warehouse SKU stock allocation.
          </p>
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium rounded-md transition-colors cursor-pointer"
        >
          <Plus size={14} /> Add warehouse
        </button>
      </div>

      {error && (
        <div className="bg-red-950/40 border border-red-900/60 text-red-300 text-xs p-3 rounded-md">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-[#121419] border border-[#232730] rounded-lg p-12 text-center text-xs text-zinc-500">
          <Loader2 size={16} className="animate-spin inline mr-2" />
          Loading warehouses...
        </div>
      ) : warehouses.length === 0 ? (
        <div className="bg-[#121419] border border-[#232730] rounded-lg p-10 text-center text-xs text-zinc-500">
          No warehouses configured yet. Add a warehouse to begin allocating inventory.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {warehouses.map((wh) => {
            const totalUnits = wh.stocks.reduce((s, st) => s + st.quantity, 0);
            return (
              <div
                key={wh.id}
                className="bg-[#121419] border border-[#232730] rounded-lg overflow-hidden flex flex-col"
              >
                <div className="px-5 py-4 border-b border-[#232730] flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Building2 size={15} className="text-zinc-400" />
                      <h2 className="text-sm font-medium text-zinc-100">{wh.name}</h2>
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      {wh.location || 'No location specified'} ·{' '}
                      <span className="font-mono tabular-nums">{totalUnits} units</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setStockModalWhId(wh.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#191c23] border border-[#232730] text-[11px] text-zinc-200 hover:bg-[#1f232b] cursor-pointer"
                    >
                      <PackagePlus size={12} /> Allocate
                    </button>
                    <button
                      onClick={() => handleDeleteWarehouse(wh.id)}
                      aria-label={`Delete ${wh.name}`}
                      className="p-1 text-zinc-500 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-[#232730] text-xs">
                  {wh.stocks.length === 0 ? (
                    <div className="px-5 py-6 text-zinc-500 text-center">
                      No SKU stock allocated to this warehouse.
                    </div>
                  ) : (
                    wh.stocks.map((st) => (
                      <div key={st.id} className="px-5 py-2.5 flex items-center justify-between">
                        <div>
                          <div className="text-zinc-200 font-medium">{st.product.name}</div>
                          <div className="text-[11px] font-mono text-zinc-500">{st.product.sku}</div>
                        </div>
                        <span className="font-mono tabular-nums text-zinc-100 font-medium">
                          {st.quantity} units
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#121419] border border-[#232730] rounded-lg w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-zinc-100">Add warehouse</h2>
              <button
                onClick={() => setIsAddOpen(false)}
                className="text-zinc-500 hover:text-zinc-200 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreateWarehouse} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Warehouse name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Central Fulfillment Hub"
                  value={whName}
                  onChange={(e) => setWhName(e.target.value)}
                  className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Location</label>
                <input
                  type="text"
                  placeholder="e.g. Austin, TX"
                  value={whLocation}
                  onChange={(e) => setWhLocation(e.target.value)}
                  className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#232730]">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-3 py-1.5 rounded-md bg-[#191c23] border border-[#232730] text-xs text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-3 py-1.5 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium cursor-pointer"
                >
                  {saving ? 'Creating...' : 'Create warehouse'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {stockModalWhId && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#121419] border border-[#232730] rounded-lg w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-zinc-100">Allocate SKU stock</h2>
              <button
                onClick={() => setStockModalWhId(null)}
                className="text-zinc-500 hover:text-zinc-200 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAllocateStock} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Product</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-2.5 py-1.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sku})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Quantity in warehouse</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={stockQty}
                  onChange={(e) => setStockQty(e.target.value)}
                  className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm font-mono text-zinc-100 focus:border-zinc-400 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#232730]">
                <button
                  type="button"
                  onClick={() => setStockModalWhId(null)}
                  className="px-3 py-1.5 rounded-md bg-[#191c23] border border-[#232730] text-xs text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-3 py-1.5 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save allocation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
