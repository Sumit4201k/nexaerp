// app/dashboard/pos/page.tsx
'use client';

import React, { useState } from 'react';
import { 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  CreditCard, 
  Banknote, 
  RotateCcw, 
  Printer, 
  CheckCircle2, 
  X, 
  PauseCircle, 
  PlayCircle,
  Tag,
  Percent,
  ScanBarcode
} from 'lucide-react';

interface CartItem {
  id: string;
  name: string;
  sku: string;
  price: number;
  qty: number;
  category: string;
}

const posCatalog = [
  { id: 'POS-01', name: 'MacBook Pro 16" M4', sku: 'MBP16-M4', price: 3499.00, category: 'Electronics', stock: 18 },
  { id: 'POS-02', name: 'Sony WH-1000XM6', sku: 'SONY-XM6', price: 449.00, category: 'Electronics', stock: 45 },
  { id: 'POS-03', name: 'Logitech MX Master 3S', sku: 'LOGI-MX3', price: 99.99, category: 'Peripherals', stock: 80 },
  { id: 'POS-04', name: 'Organic Colombian Coffee 1kg', sku: 'COF-COL-1', price: 24.50, category: 'Food & Beverage', stock: 120 },
  { id: 'POS-05', name: 'Dell UltraSharp 32" 6K', sku: 'DELL-U32', price: 899.00, category: 'Electronics', stock: 22 },
  { id: 'POS-06', name: 'Ergonomic Desk Mat Leather', sku: 'MAT-LTHR', price: 45.00, category: 'Office Supplies', stock: 64 },
  { id: 'POS-07', name: 'USB-C Thunderbolt 4 Cable 2m', sku: 'CBL-TB4', price: 39.00, category: 'Peripherals', stock: 95 },
  { id: 'POS-08', name: 'Smart RFID Card Reader', sku: 'RFID-RDR', price: 129.00, category: 'Hardware', stock: 30 },
  { id: 'POS-09', name: 'Thermal Receipt Rolls (Pack 10)', sku: 'PPR-THRM', price: 18.00, category: 'Office Supplies', stock: 150 },
  { id: 'POS-10', name: 'Steel Bottle 750ml Insulated', sku: 'BTL-STL', price: 28.00, category: 'Merchandise', stock: 85 },
];

export default function POSPage() {
  const [cart, setCart] = useState<CartItem[]>([
    { id: 'POS-02', name: 'Sony WH-1000XM6', sku: 'SONY-XM6', price: 449.00, qty: 1, category: 'Electronics' },
    { id: 'POS-03', name: 'Logitech MX Master 3S', sku: 'LOGI-MX3', price: 99.99, qty: 2, category: 'Peripherals' },
  ]);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [heldOrders, setHeldOrders] = useState<{ id: string; customer: string; time: string; items: CartItem[] }[]>([]);

  // Checkout modal
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'digital'>('card');
  const [tenderCash, setTenderCash] = useState<string>('');
  const [receiptData, setReceiptData] = useState<any>(null);

  const categories = ['All', 'Electronics', 'Peripherals', 'Office Supplies', 'Food & Beverage', 'Hardware', 'Merchandise'];

  const filteredProducts = posCatalog.filter(p => {
    const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const addToCart = (product: typeof posCatalog[0]) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { id: product.id, name: product.name, sku: product.sku, price: product.price, qty: 1, category: product.category }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return newQty > 0 ? { ...item, qty: newQty } : null;
      }
      return item;
    }).filter(Boolean) as CartItem[]);
  };

  const removeItem = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const clearCart = () => setCart([]);

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;
    const found = posCatalog.find(p => p.sku.toLowerCase() === barcodeInput.trim().toLowerCase());
    if (found) {
      addToCart(found);
      setBarcodeInput('');
    } else {
      alert(`No product found with SKU/Barcode: ${barcodeInput}`);
    }
  };

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const discountAmount = (subtotal * discountPercent) / 100;
  const taxableAmount = subtotal - discountAmount;
  const tax = taxableAmount * 0.0825; // 8.25% standard tax
  const total = taxableAmount + tax;

  const handleHoldOrder = () => {
    if (cart.length === 0) return;
    const newHold = {
      id: `HOLD-${Date.now().toString().slice(-4)}`,
      customer: customerName,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      items: [...cart],
    };
    setHeldOrders([...heldOrders, newHold]);
    setCart([]);
    setCustomerName('Walk-in Customer');
  };

  const handleRecallOrder = (holdId: string) => {
    const found = heldOrders.find(h => h.id === holdId);
    if (!found) return;
    setCart(found.items);
    setCustomerName(found.customer);
    setHeldOrders(heldOrders.filter(h => h.id !== holdId));
  };

  const handleCompletePayment = () => {
    const orderNumber = `REC-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    setReceiptData({
      orderNumber,
      customer: customerName,
      date: new Date().toLocaleString(),
      items: [...cart],
      subtotal,
      discount: discountAmount,
      tax,
      total,
      method: paymentMethod.toUpperCase(),
      cashTendered: paymentMethod === 'cash' ? Number(tenderCash) || total : total,
      change: paymentMethod === 'cash' ? Math.max(0, (Number(tenderCash) || total) - total) : 0,
    });
    setIsPaymentModalOpen(false);
    setCart([]);
    setDiscountPercent(0);
    setTenderCash('');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-white tracking-tight">Point of Sale (POS)</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Terminal #01 Active
            </span>
          </div>
          <p className="text-zinc-400 text-sm mt-1">
            High-speed checkout terminal with barcode scanner, multi-tender payment & customer receipts.
          </p>
        </div>

        {/* Barcode scanner quick input */}
        <form onSubmit={handleBarcodeSubmit} className="flex items-center gap-2">
          <div className="relative">
            <ScanBarcode size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input 
              type="text"
              placeholder="Scan Barcode / SKU..."
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              className="pl-9 pr-3 py-2 bg-white/[0.04] border border-white/[0.1] rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 w-56 transition-all"
            />
          </div>
          <button type="submit" className="px-3.5 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-medium transition-all shadow-md">
            Scan
          </button>
        </form>
      </div>

      {/* Main Terminal Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left 7 Columns: Product Catalog & Category Filters */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Search & Category Pills */}
          <div className="bg-[#0a0a0a] border border-white/[0.06] rounded-2xl p-4 space-y-3">
            <div className="relative">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input 
                type="text"
                placeholder="Search products by item name, SKU or brand..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white/[0.03] border border-white/[0.05] rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500/50 transition-all"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? 'bg-violet-600 text-white shadow-[0_0_12px_rgba(139,92,246,0.4)]'
                      : 'bg-white/[0.03] text-zinc-400 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[580px] overflow-y-auto pr-1 custom-scrollbar">
            {filteredProducts.map(product => (
              <div 
                key={product.id}
                onClick={() => addToCart(product)}
                className="bg-[#0a0a0a] border border-white/[0.05] hover:border-violet-500/40 p-3.5 rounded-xl cursor-pointer transition-all hover:bg-white/[0.02] flex flex-col justify-between group active:scale-[0.98]"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
                    <span className="font-mono">{product.sku}</span>
                    <span className="text-emerald-400 font-medium">{product.stock} in stock</span>
                  </div>
                  <h4 className="text-sm font-semibold text-zinc-200 group-hover:text-white line-clamp-2 leading-snug">
                    {product.name}
                  </h4>
                </div>

                <div className="mt-3 flex items-center justify-between pt-2 border-t border-white/[0.04]">
                  <span className="text-base font-bold text-violet-400">
                    ${product.price.toFixed(2)}
                  </span>
                  <span className="w-7 h-7 rounded-lg bg-violet-600/20 text-violet-300 flex items-center justify-center group-hover:bg-violet-600 group-hover:text-white transition-colors">
                    <Plus size={14} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 5 Columns: Active Cart & Cashier Tender */}
        <div className="lg:col-span-5 bg-[#0a0a0a] border border-white/[0.06] rounded-2xl flex flex-col min-h-[620px] sticky top-20 shadow-2xl">
          
          {/* Cart Header */}
          <div className="p-4 border-b border-white/[0.05] flex items-center justify-between bg-white/[0.01]">
            <div>
              <h3 className="font-semibold text-white flex items-center gap-2 text-sm">
                <span>Active Register Ticket</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-violet-500/10 text-violet-300">
                  {cart.reduce((sum, item) => sum + item.qty, 0)} items
                </span>
              </h3>
              <input 
                type="text" 
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer Name / Account"
                className="mt-1 text-xs text-zinc-400 bg-transparent border-b border-white/[0.1] focus:border-violet-400 focus:outline-none w-48"
              />
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={handleHoldOrder}
                title="Hold Order"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-amber-400 hover:bg-amber-500/10 transition-colors"
              >
                <PauseCircle size={18} />
              </button>
              <button 
                onClick={clearCart}
                title="Clear Ticket"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <RotateCcw size={18} />
              </button>
            </div>
          </div>

          {/* Held Orders quick banner if any */}
          {heldOrders.length > 0 && (
            <div className="px-4 py-2 bg-amber-500/10 border-b border-amber-500/20 flex items-center gap-2 overflow-x-auto text-xs text-amber-300">
              <PlayCircle size={14} className="shrink-0" />
              <span>Held tickets:</span>
              {heldOrders.map(hold => (
                <button
                  key={hold.id}
                  onClick={() => handleRecallOrder(hold.id)}
                  className="px-2 py-0.5 bg-amber-500/20 hover:bg-amber-500/30 rounded border border-amber-500/40 text-amber-200 transition-colors"
                >
                  {hold.id} ({hold.customer})
                </button>
              ))}
            </div>
          )}

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5 max-h-[300px] custom-scrollbar">
            {cart.length === 0 ? (
              <div className="h-44 flex flex-col items-center justify-center text-center text-zinc-500">
                <Tag size={28} className="mb-2 opacity-40" />
                <p className="text-sm font-medium">Ticket is empty</p>
                <p className="text-xs">Click items on the left or scan a barcode</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.id} className="p-2.5 bg-white/[0.02] border border-white/[0.04] rounded-xl flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-zinc-200 truncate">{item.name}</p>
                    <p className="text-xs text-zinc-500">${item.price.toFixed(2)} each</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => updateQty(item.id, -1)}
                      className="w-6 h-6 rounded bg-white/[0.04] hover:bg-white/[0.1] text-zinc-300 flex items-center justify-center transition-colors"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="text-sm font-semibold text-white w-5 text-center">{item.qty}</span>
                    <button 
                      onClick={() => updateQty(item.id, 1)}
                      className="w-6 h-6 rounded bg-white/[0.04] hover:bg-white/[0.1] text-zinc-300 flex items-center justify-center transition-colors"
                    >
                      <Plus size={12} />
                    </button>
                  </div>

                  <div className="text-right min-w-[70px]">
                    <p className="text-sm font-bold text-white">${(item.price * item.qty).toFixed(2)}</p>
                    <button 
                      onClick={() => removeItem(item.id)}
                      className="text-xs text-red-400 hover:text-red-300 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Cart Pricing Summary */}
          <div className="p-4 border-t border-white/[0.06] bg-black/40 space-y-2 text-sm">
            <div className="flex justify-between text-zinc-400">
              <span>Subtotal</span>
              <span className="font-medium text-zinc-200">${subtotal.toFixed(2)}</span>
            </div>

            <div className="flex items-center justify-between text-zinc-400">
              <span className="flex items-center gap-1.5">
                <Percent size={14} className="text-violet-400" /> Discount
              </span>
              <div className="flex items-center gap-1">
                {[0, 5, 10, 15].map(d => (
                  <button
                    key={d}
                    onClick={() => setDiscountPercent(d)}
                    className={`px-2 py-0.5 rounded text-xs transition-colors ${
                      discountPercent === d 
                        ? 'bg-violet-600 text-white font-bold' 
                        : 'bg-white/[0.05] text-zinc-400 hover:text-white'
                    }`}
                  >
                    {d}%
                  </button>
                ))}
              </div>
            </div>

            {discountPercent > 0 && (
              <div className="flex justify-between text-emerald-400 text-xs">
                <span>Discount ({discountPercent}%)</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
            )}

            <div className="flex justify-between text-zinc-400">
              <span>Tax (8.25%)</span>
              <span className="font-medium text-zinc-200">${tax.toFixed(2)}</span>
            </div>

            <div className="pt-2 border-t border-white/[0.06] flex justify-between items-baseline">
              <span className="text-base font-semibold text-white">Total Amount</span>
              <span className="text-2xl font-bold text-violet-400">${total.toFixed(2)}</span>
            </div>

            {/* Pay Button */}
            <button
              disabled={cart.length === 0}
              onClick={() => {
                setTenderCash(total.toFixed(2));
                setIsPaymentModalOpen(true);
              }}
              className="w-full mt-3 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <CreditCard size={18} />
              <span>Charge & Tender Payment (${total.toFixed(2)})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Payment Tender Modal */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#0f0f0f] border border-white/[0.1] rounded-2xl w-full max-w-lg p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">Select Tender & Settle Payment</h3>
                <p className="text-xs text-zinc-400">Total Due: <strong className="text-violet-400 text-sm">${total.toFixed(2)}</strong></p>
              </div>
              <button onClick={() => setIsPaymentModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            {/* Payment Method Switcher */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'card', label: 'Credit Card / POS', icon: CreditCard },
                { id: 'cash', label: 'Cash Tender', icon: Banknote },
                { id: 'digital', label: 'Mobile / QR', icon: CheckCircle2 },
              ].map(method => (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id as any)}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-2 text-xs font-semibold transition-all ${
                    paymentMethod === method.id 
                      ? 'border-violet-500 bg-violet-500/10 text-violet-300 shadow-md' 
                      : 'border-white/[0.05] bg-white/[0.02] text-zinc-400 hover:text-white'
                  }`}
                >
                  <method.icon size={20} />
                  <span>{method.label}</span>
                </button>
              ))}
            </div>

            {/* Cash Tender Details */}
            {paymentMethod === 'cash' && (
              <div className="p-4 bg-white/[0.02] border border-white/[0.05] rounded-xl space-y-3">
                <label className="text-xs font-medium text-zinc-300">Amount Tendered</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 font-bold">$</span>
                  <input 
                    type="number"
                    step="0.01"
                    value={tenderCash}
                    onChange={(e) => setTenderCash(e.target.value)}
                    className="w-full pl-8 pr-4 py-2 bg-black/40 border border-white/[0.1] rounded-xl text-white text-lg font-bold focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div className="flex justify-between text-xs pt-1">
                  <span className="text-zinc-400">Change Due to Customer:</span>
                  <span className="text-emerald-400 font-bold text-sm">
                    ${Math.max(0, (Number(tenderCash) || total) - total).toFixed(2)}
                  </span>
                </div>
              </div>
            )}

            {paymentMethod === 'card' && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-3 text-emerald-300 text-xs">
                <CheckCircle2 size={24} className="shrink-0" />
                <span>Card reader ready. Swipe, insert chip, or tap contactless customer card to settle transaction.</span>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button 
                onClick={() => setIsPaymentModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/[0.04] text-zinc-300 hover:text-white text-sm"
              >
                Cancel
              </button>
              <button 
                onClick={handleCompletePayment}
                className="px-6 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm shadow-[0_0_15px_rgba(139,92,246,0.4)]"
              >
                Confirm & Issue Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {receiptData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="bg-[#121214] border border-white/[0.1] rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl relative">
            <button 
              onClick={() => setReceiptData(null)}
              className="absolute right-4 top-4 text-zinc-400 hover:text-white"
            >
              <X size={18} />
            </button>

            {/* Receipt Content */}
            <div className="text-center border-b border-dashed border-white/[0.15] pb-4 space-y-1">
              <div className="w-10 h-10 mx-auto rounded-xl bg-violet-600 flex items-center justify-center text-white font-bold text-lg mb-2 shadow-lg">
                E
              </div>
              <h3 className="font-bold text-lg text-white">ModernERP Storefront</h3>
              <p className="text-xs text-zinc-400">123 Innovation Drive, Tech District</p>
              <p className="text-xs text-zinc-500">Tax ID: US-9842103 • Tel: +1 (800) 555-0199</p>
            </div>

            <div className="text-xs space-y-1 border-b border-dashed border-white/[0.15] pb-3 text-zinc-400">
              <div className="flex justify-between">
                <span>Receipt #:</span>
                <span className="font-mono text-zinc-200">{receiptData.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>Date & Time:</span>
                <span className="text-zinc-200">{receiptData.date}</span>
              </div>
              <div className="flex justify-between">
                <span>Customer:</span>
                <span className="text-zinc-200">{receiptData.customer}</span>
              </div>
              <div className="flex justify-between">
                <span>Payment Mode:</span>
                <span className="text-zinc-200 font-semibold">{receiptData.method}</span>
              </div>
            </div>

            {/* Itemized Table */}
            <div className="space-y-2 border-b border-dashed border-white/[0.15] pb-3 text-xs">
              {receiptData.items.map((it: CartItem) => (
                <div key={it.id} className="flex justify-between">
                  <div className="text-zinc-300">
                    <div>{it.name}</div>
                    <span className="text-zinc-500">{it.qty} x ${it.price.toFixed(2)}</span>
                  </div>
                  <span className="font-medium text-white">${(it.qty * it.price).toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Financial Totals */}
            <div className="space-y-1 text-xs border-b border-dashed border-white/[0.15] pb-3 text-zinc-400">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="text-zinc-200">${receiptData.subtotal.toFixed(2)}</span>
              </div>
              {receiptData.discount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Discount:</span>
                  <span>-${receiptData.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Tax (8.25%):</span>
                <span className="text-zinc-200">${receiptData.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-white pt-1">
                <span>TOTAL PAID:</span>
                <span className="text-violet-400">${receiptData.total.toFixed(2)}</span>
              </div>
              {receiptData.method === 'CASH' && (
                <div className="flex justify-between text-xs text-zinc-400 pt-1">
                  <span>Change Given:</span>
                  <span className="text-emerald-400 font-mono">${receiptData.change.toFixed(2)}</span>
                </div>
              )}
            </div>

            <div className="text-center text-xs text-zinc-500 pt-1">
              Thank you for your business! All items warranty eligible within 30 days.
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 pt-2">
              <button 
                onClick={() => {
                  window.print();
                }}
                className="flex-1 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-zinc-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Printer size={14} /> Print Receipt
              </button>
              <button 
                onClick={() => setReceiptData(null)}
                className="flex-1 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-all shadow-md"
              >
                Next Customer Ticket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
