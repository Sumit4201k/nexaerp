// app/dashboard/products/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Edit, Trash2, X, Loader2 } from 'lucide-react';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '@/app/actions/erp';

interface ProductRow {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit: string;
  price: number;
  stockCount: number;
  reorderLevel: number;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: 'Electronics',
    unit: 'pcs',
    price: '',
    stockCount: '',
  });

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(data);
    } catch {
      setError('Failed to load products from database.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleAddClick = () => {
    setEditingId(null);
    setError('');
    setFormData({ name: '', sku: '', category: 'Electronics', unit: 'pcs', price: '', stockCount: '0' });
    setIsModalOpen(true);
  };

  const handleEditClick = (p: ProductRow) => {
    setEditingId(p.id);
    setError('');
    setFormData({
      name: p.name,
      sku: p.sku,
      category: p.category,
      unit: p.unit,
      price: String(p.price),
      stockCount: String(p.stockCount),
    });
    setIsModalOpen(true);
  };

  const handleDeleteClick = async (id: string) => {
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch {
      setError('Failed to delete product.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        const updated = await updateProduct(editingId, {
          name: formData.name,
          sku: formData.sku,
          category: formData.category,
          price: Number(formData.price),
          stockCount: Number(formData.stockCount),
        });
        setProducts((prev) => prev.map((p) => (p.id === editingId ? updated : p)));
      } else {
        const created = await createProduct({
          name: formData.name,
          sku: formData.sku,
          category: formData.category,
          unit: formData.unit,
          price: Number(formData.price),
          stockCount: Number(formData.stockCount),
        });
        setProducts((prev) => [created, ...prev]);
      }
      setIsModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save product. Check SKU uniqueness.');
    } finally {
      setSaving(false);
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Inventory & Products</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Database-backed catalog synced with MySQL and audit logging.
          </p>
        </div>
        <button
          onClick={handleAddClick}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium rounded-md transition-colors cursor-pointer"
        >
          <Plus size={14} /> Add product
        </button>
      </div>

      {error && (
        <div className="bg-red-950/40 border border-red-900/60 text-red-300 text-xs p-3 rounded-md">
          {error}
        </div>
      )}

      <div className="bg-[#121419] border border-[#232730] rounded-lg overflow-hidden">
        <div className="p-3.5 border-b border-[#232730] flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, SKU, or category..."
              className="w-full bg-[#0c0d10] border border-[#232730] rounded-md pl-8 pr-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none"
            />
          </div>
          <span className="text-[11px] font-mono text-zinc-500 tabular-nums ml-auto">
            {filtered.length} items
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#232730] text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                <th className="px-5 py-2.5 font-medium">Product</th>
                <th className="px-5 py-2.5 font-medium">SKU</th>
                <th className="px-5 py-2.5 font-medium">Category</th>
                <th className="px-5 py-2.5 font-medium text-right">Stock</th>
                <th className="px-5 py-2.5 font-medium text-right">Price</th>
                <th className="px-5 py-2.5 font-medium">Status</th>
                <th className="px-5 py-2.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232730] text-xs">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-zinc-500">
                    <Loader2 size={16} className="animate-spin inline mr-2" />
                    Loading inventory...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-zinc-500">
                    No products found. Add one to persist it to MySQL.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const statusLabel =
                    p.stockCount <= 0
                      ? 'Out of Stock'
                      : p.stockCount <= p.reorderLevel
                      ? 'Low Stock'
                      : 'In Stock';
                  const statusColor =
                    p.stockCount <= 0
                      ? 'text-red-400 border-red-900/50 bg-red-950/30'
                      : p.stockCount <= p.reorderLevel
                      ? 'text-amber-400 border-amber-900/50 bg-amber-950/30'
                      : 'text-emerald-400 border-emerald-900/50 bg-emerald-950/30';

                  return (
                    <tr key={p.id} className="hover:bg-[#191c23]/50 transition-colors">
                      <td className="px-5 py-3 font-medium text-zinc-100">{p.name}</td>
                      <td className="px-5 py-3 font-mono text-zinc-400">{p.sku}</td>
                      <td className="px-5 py-3 text-zinc-400">{p.category}</td>
                      <td className="px-5 py-3 text-right font-mono tabular-nums text-zinc-200">
                        {p.stockCount} {p.unit}
                      </td>
                      <td className="px-5 py-3 text-right font-mono tabular-nums text-zinc-100">
                        ${p.price.toFixed(2)}
                      </td>
                      <td className="px-5 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded text-[11px] border ${statusColor}`}>
                          {statusLabel}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right space-x-2">
                        <button
                          onClick={() => handleEditClick(p)}
                          aria-label={`Edit ${p.name}`}
                          className="p-1 text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="p-1 text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#121419] border border-[#232730] rounded-lg w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-zinc-100">
                {editingId ? 'Edit product' : 'Add product'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-500 hover:text-zinc-200 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Product name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">SKU</label>
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm font-mono text-zinc-100 focus:border-zinc-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Category</label>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm font-mono text-zinc-100 focus:border-zinc-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Stock count</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.stockCount}
                    onChange={(e) => setFormData({ ...formData, stockCount: e.target.value })}
                    className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm font-mono text-zinc-100 focus:border-zinc-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#232730]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded-md bg-[#191c23] border border-[#232730] text-xs text-zinc-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-3 py-1.5 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
