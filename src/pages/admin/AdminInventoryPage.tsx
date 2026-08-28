import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Boxes, AlertTriangle, CheckCircle2, Search, ArrowUp, Plus, Minus } from 'lucide-react';

export const AdminInventoryPage: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [tempStock, setTempStock] = useState<number>(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminInventory();
      if (res.success) {
        setItems(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleUpdateStock = async (id: string, newStock: number) => {
    try {
      const res = await api.updateAdminInventoryStock(id, newStock);
      if (res.success) {
        showToast('Stock replenished successfully');
        setEditingStockId(null);
        fetchInventory();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = items.filter(
    (item) =>
      item.name?.toLowerCase().includes(search.toLowerCase()) ||
      item.sku?.toLowerCase().includes(search.toLowerCase())
  );

  const lowStockCount = items.filter((i) => i.isLowStock).length;
  const outOfStockCount = items.filter((i) => i.stock === 0).length;

  return (
    <div className="space-y-6">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 bg-emerald-500 text-neutral-950 font-bold rounded-2xl shadow-xl flex items-center gap-2 text-xs">
          <CheckCircle2 size={16} /> {toastMsg}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Real-Time Inventory & Stock Manager</h1>
          <p className="text-xs text-neutral-400 mt-1">Monitor low stock thresholds, out of stock alerts, and inline inventory replenishment</p>
        </div>
      </div>

      {/* Overview stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
            <Boxes size={20} />
          </div>
          <div>
            <div className="text-xs text-neutral-400">Total Tracked SKUs</div>
            <div className="text-xl font-bold text-white">{items.length}</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <AlertTriangle size={20} />
          </div>
          <div>
            <div className="text-xs text-neutral-400">Low Stock Warning (&lt; 10)</div>
            <div className="text-xl font-bold text-amber-400">{lowStockCount} SKUs</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
            <AlertTriangle size={20} />
          </div>
          <div>
            <div className="text-xs text-neutral-400">Out of Stock Alert</div>
            <div className="text-xl font-bold text-rose-400">{outOfStockCount} SKUs</div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" size={16} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by product name, SKU..."
          className="w-full pl-10 pr-4 py-2.5 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
        />
      </div>

      {/* Inventory Table */}
      <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-300">
            <thead className="text-[11px] uppercase tracking-wider text-neutral-400 border-b border-neutral-800 bg-neutral-950/60">
              <tr>
                <th className="py-3.5 px-4">Item & SKU</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Unit Price</th>
                <th className="py-3.5 px-4">Stock Status</th>
                <th className="py-3.5 px-4">Total Inventory</th>
                <th className="py-3.5 px-4 text-right">Inline Replenish</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-neutral-500">
                    <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Loading inventory...
                  </td>
                </tr>
              ) : filtered.length > 0 ? (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-neutral-800/40 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white">{item.name}</div>
                      <div className="text-[10px] text-neutral-400 font-mono">SKU: {item.sku}</div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-neutral-300">{item.category}</td>
                    <td className="py-3.5 px-4 font-bold text-white">${item.price?.toFixed(2)}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          item.stock === 0
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                            : item.stock <= 10
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        }`}
                      >
                        {item.stock === 0 ? 'Out of Stock' : item.stock <= 10 ? 'Low Stock Warning' : 'In Stock'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-base text-white">
                      {editingStockId === item.id ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            value={tempStock}
                            onChange={(e) => setTempStock(Number(e.target.value))}
                            className="w-16 px-2 py-1 bg-neutral-950 border border-amber-500 rounded text-xs text-white"
                          />
                          <button
                            onClick={() => handleUpdateStock(item.id, tempStock)}
                            className="px-2 py-1 bg-amber-500 text-neutral-950 font-bold text-xs rounded"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <span>{item.stock}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleUpdateStock(item.id, Math.max(0, item.stock - 5))}
                          className="p-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs flex items-center"
                          title="Decrease 5"
                        >
                          <Minus size={13} /> 5
                        </button>
                        <button
                          onClick={() => handleUpdateStock(item.id, item.stock + 10)}
                          className="px-2 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1"
                          title="Add 10"
                        >
                          <Plus size={13} /> 10
                        </button>
                        <button
                          onClick={() => handleUpdateStock(item.id, item.stock + 50)}
                          className="px-2 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-bold flex items-center gap-1"
                          title="Add 50"
                        >
                          <Plus size={13} /> 50
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-neutral-500">
                    No matching inventory items.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
