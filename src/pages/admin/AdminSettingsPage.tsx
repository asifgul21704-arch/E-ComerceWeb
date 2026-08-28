import React, { useState } from 'react';
import { api } from '../../services/api';
import { Settings, RefreshCw, CheckCircle2, Shield, Database, Store, Key } from 'lucide-react';

export const AdminSettingsPage: React.FC = () => {
  const [storeName, setStoreName] = useState('LuxeMart Global Store');
  const [supportEmail, setSupportEmail] = useState('concierge@luxemart.com');
  const [currency, setCurrency] = useState('USD ($)');
  const [taxRate, setTaxRate] = useState('8.0');
  const [freeShippingThreshold, setFreeShippingThreshold] = useState('100');
  const [isReseeding, setIsReseeding] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Store settings updated successfully');
  };

  const handleReseedDb = async () => {
    if (window.confirm('Reset database to clean seed products, initial orders, categories, and credentials?')) {
      setIsReseeding(true);
      try {
        const res = await api.reseedDatabase();
        if (res.success) {
          showToast('Database reset and seeded with demo luxury catalog!');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsReseeding(false);
      }
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 bg-emerald-500 text-neutral-950 font-bold rounded-2xl shadow-xl flex items-center gap-2 text-xs">
          <CheckCircle2 size={16} /> {toastMsg}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Store Configuration & Controls</h1>
          <p className="text-xs text-neutral-400 mt-1">
            Global store metadata, tax calculations, free shipping rules, and database management
          </p>
        </div>
      </div>

      {/* Settings Form */}
      <form onSubmit={handleSaveSettings} className="p-6 rounded-3xl bg-neutral-900/80 border border-neutral-800 space-y-6">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Store size={18} className="text-amber-400" /> Store Profile & Checkout Rules
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-neutral-400 mb-1">Store Front Name</label>
            <input
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-neutral-400 mb-1">Customer Support Email</label>
            <input
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-neutral-400 mb-1">Primary Currency</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
            >
              <option value="USD ($)">USD ($) - United States Dollar</option>
              <option value="EUR (€)">EUR (€) - Euro</option>
              <option value="GBP (£)">GBP (£) - British Pound</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-neutral-400 mb-1">Standard Sales Tax Rate (%)</label>
            <input
              type="number"
              step="0.1"
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-neutral-400 mb-1">Free Shipping Order Threshold ($)</label>
            <input
              type="number"
              value={freeShippingThreshold}
              onChange={(e) => setFreeShippingThreshold(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs uppercase tracking-wider shadow-md shadow-amber-500/10 transition"
          >
            Save Store Settings
          </button>
        </div>
      </form>

      {/* Database Maintenance & Demo Seed Box */}
      <div className="p-6 rounded-3xl bg-neutral-900/80 border border-neutral-800 space-y-4">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Database size={18} className="text-amber-400" /> Database Maintenance & Demo Factory
        </h2>
        <p className="text-xs text-neutral-400">
          Reset all products, orders, categories, and test user credentials back to default verified demo data.
        </p>

        <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-white">Reset / Seed Demo Catalog</div>
            <div className="text-[11px] text-neutral-500 mt-0.5">
              Re-populates 8 rich products, 6 categories, orders, and credentials.
            </div>
          </div>
          <button
            onClick={handleReseedDb}
            disabled={isReseeding}
            className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-amber-400 border border-neutral-700 text-xs font-bold flex items-center gap-2 transition disabled:opacity-50"
          >
            <RefreshCw size={14} className={isReseeding ? 'animate-spin' : ''} />
            {isReseeding ? 'Reseeding...' : 'Reseed Database'}
          </button>
        </div>
      </div>
    </div>
  );
};
