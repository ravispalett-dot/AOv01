import { resolveSafeImageUrl } from "../../utils/resolveSafeImageUrl";
import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MartOrderStatus } from '../../types';
import { downloadCsv, formatAdminDateTime, formatINR } from './adminTypes';
import {
  Check,
  Download,
  ExternalLink,
  Package,
  Search,
  ShoppingBag,
  Trash2,
} from 'lucide-react';

export const AdminCommerceSection: React.FC = () => {
  const {
    martItems,
    martOrders,
    updateMartItem,
    deleteMartItem,
    updateMartOrderItemStatus,
    setCurrentView,
    showToast,
  } = useApp();

  const [subTab, setSubTab] = useState<'listings' | 'orders'>('listings');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [draftPrice, setDraftPrice] = useState<string>('');
  const [draftStock, setDraftStock] = useState<string>('');
  const [trackingNotes, setTrackingNotes] = useState<Record<string, string>>({});

  const categories = useMemo(
    () => Array.from(new Set(martItems.map((i) => i.category))).sort(),
    [martItems]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return martItems.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.sellerName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.medium.toLowerCase().includes(q)
      );
    });
  }, [martItems, searchQuery, categoryFilter]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...martOrders]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((order) => {
        if (!q) return true;
        return (
          order.orderNumber.toLowerCase().includes(q) ||
          order.buyerName.toLowerCase().includes(q) ||
          order.buyerEmail.toLowerCase().includes(q) ||
          order.city.toLowerCase().includes(q) ||
          order.items.some(
            (it) =>
              it.title.toLowerCase().includes(q) || it.sellerName.toLowerCase().includes(q)
          )
        );
      });
  }, [martOrders, searchQuery]);

  const totalRevenue = martOrders.reduce((sum, o) => sum + o.grandTotal, 0);
  const activeListingsCount = martItems.filter((i) => i.isActive).length;

  const startInlineEdit = (id: string, price: number, stock: number) => {
    setEditingItemId(id);
    setDraftPrice(String(price));
    setDraftStock(String(stock));
  };

  const commitInlineEdit = (id: string) => {
    const parsedPrice = Math.max(0, Number(draftPrice) || 0);
    const parsedStock = Math.max(0, Math.floor(Number(draftStock) || 0));
    updateMartItem(id, { price: parsedPrice, stock: parsedStock });
    setEditingItemId(null);
  };

  const handleExportOrdersCsv = () => {
    downloadCsv(
      `ao-mart-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Order Number',
        'Date',
        'Buyer Name',
        'Buyer Email',
        'City / State',
        'Payment',
        'Items Count',
        'Grand Total (INR)',
      ],
      filteredOrders.map((o) => [
        o.orderNumber,
        formatAdminDateTime(o.createdAt),
        o.buyerName,
        o.buyerEmail,
        `${o.city}, ${o.state}`,
        o.paymentMethod.toUpperCase(),
        o.items.length,
        o.grandTotal,
      ])
    );
    showToast(`Exported ${filteredOrders.length} AO Mart order(s) to CSV.`);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">AO Mart Marketplace &amp; Orders</h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {activeListingsCount} active artworks · {martOrders.length} collector orders · {formatINR(totalRevenue)} gross volume
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {subTab === 'orders' && (
            <button
              type="button"
              onClick={handleExportOrdersCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5 text-[#0A2566]" />
              <span>Export Orders CSV</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setCurrentView('mart')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A2566] hover:bg-[#071A48] px-3.5 py-2 text-xs font-bold text-[#ffffff] cursor-pointer whitespace-nowrap"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open AO Mart</span>
          </button>
        </div>
      </div>

      {/* Sub-view Switcher & Search */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 self-start">
          <button
            type="button"
            onClick={() => setSubTab('listings')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'listings'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Artworks &amp; Listings ({martItems.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('orders')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'orders'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            <span>Orders &amp; Fulfillment ({martOrders.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 flex-1 md:justify-end">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                subTab === 'listings'
                  ? 'Search artwork, artist, medium...'
                  : 'Search order #, buyer, city...'
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50/60 focus:bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
            />
          </div>

          {subTab === 'listings' && (
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* ARTWORKS LISTINGS TABLE */}
      {subTab === 'listings' && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500">
                <tr>
                  <th className="px-4 py-3">Artwork</th>
                  <th className="px-3 py-3">Artist &amp; Category</th>
                  <th className="px-3 py-3 text-right">Price</th>
                  <th className="px-3 py-3 text-right">Stock</th>
                  <th className="px-3 py-3">Visibility</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                      No artworks match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => {
                    const isEditing = editingItemId === item.id;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={resolveSafeImageUrl(item.images[0])}
                              alt={item.title}
                              className="h-11 w-11 rounded-lg object-cover border border-slate-200 shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 truncate max-w-[220px]">
                                {item.title}
                              </div>
                              <div className="text-xs text-slate-500 truncate max-w-[220px]">
                                {item.editionType} · {item.medium}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-3 py-3">
                          <div className="font-semibold text-slate-800">{item.sellerName}</div>
                          <div className="text-xs text-slate-500">{item.category}</div>
                        </td>

                        <td className="px-3 py-3 text-right font-mono tabular-nums font-bold text-slate-900">
                          {isEditing ? (
                            <input
                              type="number"
                              min={0}
                              value={draftPrice}
                              onChange={(e) => setDraftPrice(e.target.value)}
                              className="w-24 rounded-md border border-[#0A2566] px-2 py-1 text-right text-xs font-mono"
                            />
                          ) : (
                            formatINR(item.price)
                          )}
                        </td>

                        <td className="px-3 py-3 text-right font-mono tabular-nums">
                          {isEditing ? (
                            <input
                              type="number"
                              min={0}
                              value={draftStock}
                              onChange={(e) => setDraftStock(e.target.value)}
                              className="w-16 rounded-md border border-[#0A2566] px-2 py-1 text-right text-xs font-mono"
                            />
                          ) : (
                            <span
                              className={
                                item.stock > 0
                                  ? 'font-semibold text-slate-800'
                                  : 'font-bold text-rose-600'
                              }
                            >
                              {item.stock}
                            </span>
                          )}
                        </td>

                        <td className="px-3 py-3">
                          <button
                            type="button"
                            onClick={() =>
                              updateMartItem(item.id, { isActive: !item.isActive })
                            }
                            className={`rounded-md border px-2 py-1 text-xs font-bold cursor-pointer whitespace-nowrap ${
                              item.isActive
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {item.isActive ? 'Active on Mart' : 'Hidden'}
                          </button>
                        </td>

                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {isEditing ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => commitInlineEdit(item.id)}
                                  className="inline-flex items-center gap-1 rounded-md bg-[#0A2566] px-2.5 py-1 text-xs font-bold text-[#ffffff] cursor-pointer"
                                >
                                  <Check className="h-3 w-3" />
                                  <span>Save</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingItemId(null)}
                                  className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-600 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    startInlineEdit(item.id, item.price, item.stock)
                                  }
                                  className="rounded-md border border-slate-200 bg-white hover:bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 cursor-pointer"
                                >
                                  Edit Price/Stock
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteMartItem(item.id)}
                                  className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-400 hover:text-rose-600 cursor-pointer"
                                  title="Delete listing"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ORDERS & FULFILLMENT */}
      {subTab === 'orders' && (
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
              <Package className="h-8 w-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-800">
                {martOrders.length === 0
                  ? 'No AO Mart orders placed yet'
                  : 'No orders match your search query'}
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Collector orders placed through AO Mart checkout appear here with full shipping details and item-level fulfillment status controls.
              </p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-slate-50 border-b border-slate-200 text-xs">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-mono font-bold text-[#0A2566] tabular-nums">
                      {order.orderNumber}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="font-semibold text-slate-800">{order.buyerName}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-600">
                      {order.city}, {order.state} {order.postalCode}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="uppercase font-mono text-slate-600">
                      {order.paymentMethod}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-slate-500 tabular-nums">
                      {formatAdminDateTime(order.createdAt)}
                    </span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums text-sm">
                      {formatINR(order.grandTotal)}
                    </span>
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {order.items.map((item) => {
                    const noteKey = `${order.id}-${item.itemId}`;
                    const noteVal =
                      trackingNotes[noteKey] !== undefined
                        ? trackingNotes[noteKey]
                        : item.trackingNote || '';
                    return (
                      <div
                        key={noteKey}
                        className="px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={resolveSafeImageUrl(item.image)}
                            alt={item.title}
                            className="h-12 w-12 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-slate-900 truncate">
                              {item.title}
                            </div>
                            <div className="text-xs text-slate-500">
                              Seller: {item.sellerName} · Qty {item.quantity} ·{' '}
                              <span className="font-mono tabular-nums font-semibold text-slate-700">
                                {formatINR(item.price * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <input
                            type="text"
                            value={noteVal}
                            onChange={(e) =>
                              setTrackingNotes((prev) => ({
                                ...prev,
                                [noteKey]: e.target.value,
                              }))
                            }
                            placeholder="Courier / tracking note..."
                            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566] w-48"
                          />

                          <select
                            value={item.status}
                            onChange={(e) =>
                              updateMartOrderItemStatus(
                                order.id,
                                item.itemId,
                                e.target.value as MartOrderStatus,
                                noteVal.trim() || undefined
                              )
                            }
                            className="text-xs"
                          >
                            <option value="received">Order Received</option>
                            <option value="packed">Packed</option>
                            <option value="dispatched">Dispatched</option>
                            <option value="delivered">Delivered</option>
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
