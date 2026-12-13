// app/dashboard/pos/page.tsx
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Banknote,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { getProducts, completePosSale } from '@/app/actions/erp';

interface ProductItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stockCount: number;
}

interface CartItem {
  productId: string;
  name: string;
  sku: string;
  price: number;
  qty: number;
  maxStock: number;
}

export default function POSPage() {
  const [catalog, setCatalog] = useState<ProductItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash' | 'digital'>('card');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<{
    receiptId: string;
    total: number;
    itemCount: number;
  } | null>(null);

  const loadCatalog = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setCatalog(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load catalog.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const categories = ['All', ...Array.from(new Set(catalog.map((p) => p.category)))];

  const filtered = catalog.filter((p) => {
    const matchCat = category === 'All' || p.category === category;
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const addToCart = (prod: ProductItem) => {
    if (prod.stockCount <= 0) return;
    setError('');
    setReceipt(null);
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === prod.id);
      if (existing) {
        if (existing.qty >= prod.stockCount) return prev;
        return prev.map((i) =>
          i.productId === prod.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: prod.id,
          name: prod.name,
          sku: prod.sku,
          price: prod.price,
          qty: 1,
          maxStock: prod.stockCount,
        },
      ];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const next = Math.min(item.maxStock, item.qty + delta);
          return next > 0 ? { ...item, qty: next } : null;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discountAmt = subtotal * (discountPercent / 100);
  const total = Math.max(0, subtotal - discountAmt);

  const handleCheckout = async () => {
    if (!cart.length) return;
    setProcessing(true);
    setError('');
    try {
      const res = await completePosSale({
        items: cart.map((i) => ({ productId: i.productId, qty: i.qty })),
        paymentMethod,
        discountPercent,
        customerName,
      });
      setReceipt({
        receiptId: res.receiptId,
        total: res.total,
        itemCount: res.lineItems.reduce((s, i) => s + i.qty, 0),
      });
      setCart([]);
      setDiscountPercent(0);
      await loadCatalog();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Point of Sale</h1>
        <p className="text-xs text-zinc-400 mt-0.5">
          Live register connected to MySQL inventory — sales atomically decrement stock and log receipts.
        </p>
      </div>

      {error && (
        <div className="bg-red-950/40 border border-red-900/60 text-red-300 text-xs p-3 rounded-md">
          {error}
        </div>
      )}

      {receipt && (
        <div className="bg-emerald-950/30 border border-emerald-900/50 text-emerald-300 text-xs p-3.5 rounded-md flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} />
            <span>
              Sale <span className="font-mono font-semibold">{receipt.receiptId}</span> completed ·{' '}
              {receipt.itemCount} items ·{' '}
              <span className="font-mono font-semibold">${receipt.total.toFixed(2)}</span>
            </span>
          </div>
          <button
            onClick={() => setReceipt(null)}
            className="text-emerald-400 hover:text-emerald-200 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Catalog */}
        <div className="lg:col-span-2 bg-[#121419] border border-[#232730] rounded-lg overflow-hidden">
          <div className="p-3.5 border-b border-[#232730] flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products or SKU..."
                className="w-full bg-[#0c0d10] border border-[#232730] rounded-md pl-8 pr-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-1 overflow-x-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap cursor-pointer ${
                    category === cat
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'bg-[#0c0d10] border border-[#232730] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-xs text-zinc-500">
              <Loader2 size={16} className="animate-spin inline mr-2" />
              Loading live catalog...
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-px bg-[#232730]">
              {filtered.map((prod) => (
                <button
                  key={prod.id}
                  disabled={prod.stockCount <= 0}
                  onClick={() => addToCart(prod)}
                  className="bg-[#121419] hover:bg-[#191c23] disabled:opacity-40 p-4 text-left transition-colors flex flex-col justify-between gap-3 cursor-pointer disabled:cursor-not-allowed"
                >
                  <div>
                    <div className="text-xs font-medium text-zinc-100 line-clamp-2">{prod.name}</div>
                    <div className="text-[11px] font-mono text-zinc-500 mt-0.5">{prod.sku}</div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#232730]">
                    <span className="text-sm font-mono font-semibold tabular-nums text-zinc-100">
                      ${prod.price.toFixed(2)}
                    </span>
                    <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
                      {prod.stockCount} left
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Register Ticket */}
        <div className="bg-[#121419] border border-[#232730] rounded-lg p-4 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#232730]">
            <h2 className="text-sm font-medium text-zinc-100">Current ticket</h2>
            {cart.length > 0 && (
              <button
                onClick={() => setCart([])}
                className="text-[11px] text-zinc-500 hover:text-red-400 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div>
            <label className="block text-[11px] text-zinc-500 mb-1">Customer</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-2.5 py-1.5 text-xs text-zinc-100 focus:border-zinc-400 focus:outline-none"
            />
          </div>

          <div className="divide-y divide-[#232730] max-h-64 overflow-y-auto custom-scrollbar">
            {cart.length === 0 ? (
              <div className="py-8 text-center text-xs text-zinc-500">
                Select items from the catalog to add to ticket.
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.productId} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-zinc-200 truncate">{item.name}</div>
                    <div className="text-[11px] font-mono text-zinc-500">
                      ${item.price.toFixed(2)} × {item.qty}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => updateQty(item.productId, -1)}
                      className="p-1 rounded bg-[#191c23] border border-[#232730] text-zinc-300 cursor-pointer"
                    >
                      <Minus size={11} />
                    </button>
                    <span className="text-xs font-mono tabular-nums w-5 text-center">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => updateQty(item.productId, 1)}
                      className="p-1 rounded bg-[#191c23] border border-[#232730] text-zinc-300 cursor-pointer"
                    >
                      <Plus size={11} />
                    </button>
                    <button
                      onClick={() =>
                        setCart((prev) => prev.filter((i) => i.productId !== item.productId))
                      }
                      className="p-1 text-zinc-500 hover:text-red-400 cursor-pointer ml-1"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="pt-3 border-t border-[#232730] space-y-2 text-xs">
            <div className="flex items-center justify-between text-zinc-400">
              <span>Discount (%)</span>
              <input
                type="number"
                min="0"
                max="100"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(Number(e.target.value) || 0)}
                className="w-16 bg-[#0c0d10] border border-[#232730] rounded px-2 py-0.5 text-right font-mono text-zinc-100"
              />
            </div>
            <div className="flex items-center justify-between text-zinc-400">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm font-semibold text-zinc-100 pt-1">
              <span>Total</span>
              <span className="font-mono tabular-nums">${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPaymentMethod('card')}
              className={`py-1.5 rounded-md text-xs font-medium border flex items-center justify-center gap-1.5 cursor-pointer ${
                paymentMethod === 'card'
                  ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                  : 'bg-[#0c0d10] text-zinc-400 border-[#232730]'
              }`}
            >
              <CreditCard size={13} /> Card
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('cash')}
              className={`py-1.5 rounded-md text-xs font-medium border flex items-center justify-center gap-1.5 cursor-pointer ${
                paymentMethod === 'cash'
                  ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                  : 'bg-[#0c0d10] text-zinc-400 border-[#232730]'
              }`}
            >
              <Banknote size={13} /> Cash
            </button>
          </div>

          <button
            type="button"
            disabled={cart.length === 0 || processing}
            onClick={handleCheckout}
            className="w-full py-2 rounded-md bg-zinc-100 hover:bg-white disabled:opacity-40 text-zinc-950 text-xs font-semibold transition-colors cursor-pointer"
          >
            {processing ? 'Processing sale...' : `Complete sale ($${total.toFixed(2)})`}
          </button>
        </div>
      </div>
    </div>
  );
}
