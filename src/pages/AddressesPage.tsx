import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Plus, Trash2, CheckCircle, ChevronRight, Home, Building } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { addAddress, deleteAddress, setDefaultAddress } from '../redux/slices/userSlice';
import { showToast } from '../redux/slices/uiSlice';
import { Address } from '../types';

export const AddressesPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const addresses = useAppSelector((state) => state.user.addresses);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<Omit<Address, 'id'>>({
    type: 'Home',
    fullName: 'Sajidor Rahman',
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    phone: '+1 (555) 234-5678',
    isDefault: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.addressLine && formData.city) {
      dispatch(addAddress(formData));
      setShowModal(false);
      dispatch(showToast({ message: 'Address saved successfully!', type: 'success' }));
    }
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-slate-400">
        <Link to="/profile" className="hover:text-slate-700">Profile</Link>
        <ChevronRight size={14} />
        <span className="text-[#272561] font-bold">Saved Addresses</span>
      </nav>

      {/* Header */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Shipping & Billing Addresses
          </h1>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            Manage and organize your delivery locations for swift one-click checkout
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-2.5 rounded-full bg-[#272561] text-white text-xs font-bold hover:bg-[#3B388D] transition-colors flex items-center gap-1.5 shadow-md shadow-indigo-950/20 self-start sm:self-auto"
        >
          <Plus size={15} /> Add New Address
        </button>
      </div>

      {/* Address Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {addresses.map((addr) => (
          <div
            key={addr.id}
            className={`p-6 rounded-3xl bg-white border-2 transition-all flex flex-col justify-between space-y-4 ${
              addr.isDefault
                ? 'border-[#272561] shadow-md shadow-indigo-950/5'
                : 'border-slate-100 shadow-sm hover:border-slate-200'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-indigo-50 text-[#272561] flex items-center justify-center">
                    {addr.type === 'Home' ? <Home size={16} /> : <Building size={16} />}
                  </span>
                  <span className="font-extrabold text-sm text-slate-900">{addr.type}</span>
                </div>
                {addr.isDefault && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-100 px-2.5 py-0.5 rounded-full">
                    Default
                  </span>
                )}
              </div>

              <div className="space-y-1 text-xs text-slate-600">
                <p className="font-bold text-slate-900">{addr.fullName}</p>
                <p>{addr.addressLine}</p>
                <p>
                  {addr.city}, {addr.state} {addr.postalCode}
                </p>
                <p className="text-slate-400">{addr.country}</p>
                <p className="text-slate-500 pt-1">Phone: {addr.phone}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
              {!addr.isDefault ? (
                <button
                  onClick={() => dispatch(setDefaultAddress(addr.id))}
                  className="font-bold text-indigo-600 hover:underline"
                >
                  Set as Default
                </button>
              ) : (
                <span className="text-emerald-600 font-bold flex items-center gap-1">
                  <CheckCircle size={13} /> Active Default
                </span>
              )}

              {addresses.length > 1 && (
                <button
                  onClick={() => {
                    dispatch(deleteAddress(addr.id));
                    dispatch(showToast({ message: 'Address removed', type: 'info' }));
                  }}
                  className="text-slate-400 hover:text-rose-500 p-1"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Address Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setShowModal(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 md:p-8 shadow-2xl z-10 space-y-5">
            <h3 className="text-lg font-bold text-slate-900">Add New Shipping Address</h3>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Type (e.g. Home, Office)
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  >
                    <option value="Home">Home</option>
                    <option value="Office">Office</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Street Address
                </label>
                <input
                  type="text"
                  required
                  placeholder="123 Fashion Blvd, Apt 4B"
                  value={formData.addressLine}
                  onChange={(e) => setFormData({ ...formData, addressLine: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.postalCode}
                    onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 rounded-full border border-slate-200 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-full bg-[#272561] text-white text-xs font-bold shadow-md"
                >
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
