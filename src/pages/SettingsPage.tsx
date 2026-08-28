import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Lock,
  Globe,
  Trash2,
  ChevronRight,
  Shield,
  Smartphone,
  Eye,
  Check,
} from 'lucide-react';
import { useAppDispatch } from '../redux/hooks';
import { showToast } from '../redux/slices/uiSlice';

export const SettingsPage: React.FC = () => {
  const dispatch = useAppDispatch();

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [promoAlerts, setPromoAlerts] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length >= 6) {
      setCurrentPassword('');
      setNewPassword('');
      dispatch(showToast({ message: 'Password updated successfully!', type: 'success' }));
    } else {
      dispatch(showToast({ message: 'Password must be at least 6 characters', type: 'error' }));
    }
  };

  return (
    <div className="space-y-8 pb-20 max-w-4xl">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-slate-400">
        <Link to="/profile" className="hover:text-slate-700">Profile</Link>
        <ChevronRight size={14} />
        <span className="text-[#272561] font-bold">Account Settings</span>
      </nav>

      {/* Header */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
          Account & Security Settings
        </h1>
        <p className="text-xs md:text-sm text-slate-500 mt-1">
          Customize notifications, manage passwords, and configure your privacy settings
        </p>
      </div>

      {/* 1. Notifications Settings */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5 text-[#272561] pb-3 border-b border-slate-100">
          <Bell size={20} />
          <h3 className="font-extrabold text-base text-slate-900">
            Notification Preferences
          </h3>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Order Status Updates</h4>
              <p className="text-xs text-slate-500">Receive email tracking notifications on order shipment</p>
            </div>
            <button
              onClick={() => {
                setEmailAlerts(!emailAlerts);
                dispatch(showToast({ message: 'Preferences updated', type: 'info' }));
              }}
              className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                emailAlerts ? 'bg-[#272561]' : 'bg-slate-200'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  emailAlerts ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <div>
              <h4 className="text-sm font-bold text-slate-900">SMS Dispatch Alerts</h4>
              <p className="text-xs text-slate-500">Receive direct SMS when your parcel is out for delivery</p>
            </div>
            <button
              onClick={() => {
                setSmsAlerts(!smsAlerts);
                dispatch(showToast({ message: 'Preferences updated', type: 'info' }));
              }}
              className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                smsAlerts ? 'bg-[#272561]' : 'bg-slate-200'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  smsAlerts ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Promotions & Flash Deals</h4>
              <p className="text-xs text-slate-500">Be first to know when seasonal 50% discount sales drop</p>
            </div>
            <button
              onClick={() => {
                setPromoAlerts(!promoAlerts);
                dispatch(showToast({ message: 'Preferences updated', type: 'info' }));
              }}
              className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                promoAlerts ? 'bg-[#272561]' : 'bg-slate-200'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  promoAlerts ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Password & Security */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5 text-[#272561] pb-3 border-b border-slate-100">
          <Shield size={20} />
          <h3 className="font-extrabold text-base text-slate-900">
            Security & Authentication
          </h3>
        </div>

        <form onSubmit={handlePasswordUpdate} className="space-y-4 max-w-md">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
              Current Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
              New Password
            </label>
            <input
              type="password"
              required
              placeholder="At least 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-full bg-[#272561] text-white text-xs font-bold shadow-md hover:bg-[#3B388D] transition-colors"
          >
            Update Password
          </button>
        </form>
      </div>

      {/* 3. Danger Zone */}
      <div className="bg-rose-50/50 rounded-3xl p-6 md:p-8 border border-rose-100 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-rose-950">Deactivate LuxeMart Account</h3>
            <p className="text-xs text-rose-700/80">
              Permanently remove your order history, saved addresses, and active reward points.
            </p>
          </div>
          <button
            onClick={() => dispatch(showToast({ message: 'Account deactivation requested', type: 'error' }))}
            className="px-4 py-2 rounded-xl bg-white text-rose-600 border border-rose-200 text-xs font-bold hover:bg-rose-100 transition-colors"
          >
            Deactivate
          </button>
        </div>
      </div>
    </div>
  );
};
