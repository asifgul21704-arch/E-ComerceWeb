import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Package,
  Heart,
  Settings,
  Sparkles,
  Camera,
  Upload,
  Image as ImageIcon,
  Check,
  X,
  Edit3,
  ShieldCheck,
  RefreshCw,
  Link as LinkIcon,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { updateProfile } from '../redux/slices/userSlice';
import { showToast } from '../redux/slices/uiSlice';

const PRESET_AVATARS = [
  {
    id: 'avatar-1',
    name: 'Classic Urban',
    url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'avatar-2',
    name: 'Modern Chic',
    url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'avatar-3',
    name: 'Smart Minimalist',
    url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'avatar-4',
    name: 'Creative Studio',
    url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'avatar-5',
    name: 'Fashion Stylist',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'avatar-6',
    name: 'Executive Tech',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'avatar-7',
    name: 'Editorial Aesthetic',
    url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'avatar-8',
    name: 'Contemporary',
    url: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=300&q=80',
  },
];

export const ProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.user);
  const profile = user.profile;
  const orders = useAppSelector((state) => state.orders.orders);
  const wishlist = useAppSelector((state) => state.wishlist.items);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [activeAvatarTab, setActiveAvatarTab] = useState<'upload' | 'presets' | 'url'>('presets');

  const [formData, setFormData] = useState({
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    avatar: profile.avatar,
    statusText: profile.statusText || 'Active status',
    bio: profile.bio || 'Passionate about modern luxury fashion, footwear, and curated essentials.',
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      dispatch(showToast({ message: 'Please select a valid image file (PNG, JPG, WebP)', type: 'error' }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      dispatch(showToast({ message: 'Image size must be less than 5MB', type: 'error' }));
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setFormData((prev) => ({ ...prev, avatar: dataUrl }));
        dispatch(updateProfile({ avatar: dataUrl }));
        dispatch(showToast({ message: 'Profile photo updated from device!', type: 'success' }));
        setIsAvatarModalOpen(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSelectPreset = (url: string) => {
    setFormData((prev) => ({ ...prev, avatar: url }));
    dispatch(updateProfile({ avatar: url }));
    dispatch(showToast({ message: 'Avatar updated!', type: 'success' }));
    setIsAvatarModalOpen(false);
  };

  const handleApplyCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customImageUrl.trim()) return;

    try {
      new URL(customImageUrl);
      setFormData((prev) => ({ ...prev, avatar: customImageUrl.trim() }));
      dispatch(updateProfile({ avatar: customImageUrl.trim() }));
      dispatch(showToast({ message: 'Custom image URL applied!', type: 'success' }));
      setCustomImageUrl('');
      setIsAvatarModalOpen(false);
    } catch {
      dispatch(showToast({ message: 'Please enter a valid HTTP/HTTPS image URL', type: 'error' }));
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      dispatch(showToast({ message: 'Full name cannot be empty', type: 'error' }));
      return;
    }
    dispatch(
      updateProfile({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        avatar: formData.avatar,
        statusText: formData.statusText.trim(),
        bio: formData.bio.trim(),
      })
    );
    setIsEditing(false);
    dispatch(showToast({ message: 'Profile saved successfully!', type: 'success' }));
  };

  const handleCancel = () => {
    setFormData({
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      avatar: profile.avatar,
      statusText: profile.statusText || 'Active status',
      bio: profile.bio || '',
    });
    setIsEditing(false);
  };

  return (
    <div id="profile-page-container" className="space-y-8 pb-20">
      {/* Hidden File Input for Image Upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Profile Header Hero */}
      <div
        id="profile-hero-card"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#1E1B4B] via-[#272561] to-[#3B388D] text-white p-6 sm:p-8 md:p-10 shadow-xl border border-indigo-500/20"
      >
        {/* Subtle Decorative Background Aura */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
          {/* Avatar with Camera Button & Tier Badge */}
          <div className="relative group">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl overflow-hidden border-4 border-white/20 shadow-2xl bg-slate-800">
              <img
                src={formData.avatar}
                alt={profile.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              {/* Overlay Hover Camera Button */}
              <button
                id="avatar-change-overlay-btn"
                type="button"
                onClick={() => setIsAvatarModalOpen(true)}
                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[11px] font-bold gap-1"
                aria-label="Change profile picture"
              >
                <Camera size={20} />
                <span>Change</span>
              </button>
            </div>

            {/* Quick Change Badge Button */}
            <button
              id="avatar-quick-camera-btn"
              onClick={() => setIsAvatarModalOpen(true)}
              className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-white text-[#272561] hover:bg-indigo-50 shadow-lg border border-indigo-100 transition-transform active:scale-95"
              title="Upload or Change Photo"
              aria-label="Change photo"
            >
              <Camera size={14} className="stroke-[2.5]" />
            </button>

            <span className="absolute -top-2 -left-2 px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-black text-[9px] uppercase tracking-wider shadow-md">
              VIP Gold
            </span>
          </div>

          {/* User Info & Quick Meta */}
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white">
                {profile.name}
              </h1>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-indigo-200 border border-white/10 backdrop-blur-sm">
                <ShieldCheck size={14} className="text-emerald-400" />
                Verified Account
              </span>
            </div>

            <p className="text-xs sm:text-sm text-indigo-100 flex items-center justify-center sm:justify-start gap-2">
              <Mail size={14} className="text-indigo-300" />
              <span>{profile.email}</span>
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1 text-xs text-indigo-200">
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-xl">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {profile.statusText || 'Active status'}
              </span>
              <span>•</span>
              <span className="text-indigo-200/80">Member since {profile.memberSince}</span>
            </div>

            {profile.bio && (
              <p className="text-xs text-indigo-100/80 max-w-xl pt-1 italic sm:not-italic">
                "{profile.bio}"
              </p>
            )}
          </div>

          {/* Top Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              id="open-avatar-picker-btn"
              onClick={() => setIsAvatarModalOpen(true)}
              className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 backdrop-blur-md transition-all flex items-center gap-1.5"
            >
              <ImageIcon size={14} />
              <span>Update Photo</span>
            </button>

            <button
              id="toggle-edit-profile-btn"
              onClick={() => setIsEditing(!isEditing)}
              className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shadow-md ${
                isEditing
                  ? 'bg-rose-500 hover:bg-rose-600 text-white'
                  : 'bg-white text-[#272561] hover:bg-indigo-50'
              }`}
            >
              {isEditing ? (
                <>
                  <X size={14} /> Cancel
                </>
              ) : (
                <>
                  <Edit3 size={14} /> Edit Profile
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Avatar Picker Modal / Drawer */}
      {isAvatarModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-[#272561] flex items-center justify-center">
                  <Camera size={18} />
                </div>
                <h3 className="font-extrabold text-slate-900 text-base">Update Profile Picture</h3>
              </div>
              <button
                onClick={() => setIsAvatarModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Current Preview */}
            <div className="flex items-center gap-4 p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
              <img
                src={formData.avatar}
                alt="Preview"
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-indigo-300 shadow-sm"
              />
              <div>
                <p className="text-xs font-bold text-slate-900 uppercase tracking-wider">Active Preview</p>
                <p className="text-xs text-slate-500">This photo will appear on your navbar and reviews</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
              <button
                onClick={() => setActiveAvatarTab('presets')}
                className={`flex-1 py-2 rounded-lg transition-all ${
                  activeAvatarTab === 'presets'
                    ? 'bg-white text-[#272561] shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Designer Avatars
              </button>
              <button
                onClick={() => setActiveAvatarTab('upload')}
                className={`flex-1 py-2 rounded-lg transition-all ${
                  activeAvatarTab === 'upload'
                    ? 'bg-white text-[#272561] shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Upload Device Image
              </button>
              <button
                onClick={() => setActiveAvatarTab('url')}
                className={`flex-1 py-2 rounded-lg transition-all ${
                  activeAvatarTab === 'url'
                    ? 'bg-white text-[#272561] shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Image URL
              </button>
            </div>

            {/* Tab 1: Presets */}
            {activeAvatarTab === 'presets' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 font-medium">
                  Select a high-resolution curated designer avatar:
                </p>
                <div className="grid grid-cols-4 gap-3">
                  {PRESET_AVATARS.map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => handleSelectPreset(av.url)}
                      className={`group relative rounded-2xl overflow-hidden aspect-square border-2 transition-all ${
                        formData.avatar === av.url
                          ? 'border-[#272561] ring-4 ring-indigo-500/20 scale-95'
                          : 'border-slate-200 hover:border-indigo-400'
                      }`}
                    >
                      <img
                        src={av.url}
                        alt={av.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      {formData.avatar === av.url && (
                        <div className="absolute inset-0 bg-[#272561]/40 flex items-center justify-center text-white">
                          <Check size={18} className="stroke-[3]" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 2: Upload */}
            {activeAvatarTab === 'upload' && (
              <div className="space-y-4">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-indigo-200 hover:border-[#272561] hover:bg-indigo-50/50 rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2"
                >
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#272561] flex items-center justify-center shadow-inner">
                    <Upload size={22} />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">
                      Click to browse image from your device
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">
                      PNG, JPG, WebP up to 5MB supported
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-2.5 rounded-xl bg-[#272561] text-white text-xs font-bold hover:bg-[#3B388D] transition-colors flex items-center justify-center gap-2 shadow-md shadow-indigo-950/20"
                >
                  <Upload size={14} /> Choose File
                </button>
              </div>
            )}

            {/* Tab 3: Custom URL */}
            {activeAvatarTab === 'url' && (
              <form onSubmit={handleApplyCustomUrl} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">
                    Paste Image Web URL
                  </label>
                  <div className="relative">
                    <input
                      type="url"
                      placeholder="https://example.com/my-photo.jpg"
                      value={customImageUrl}
                      onChange={(e) => setCustomImageUrl(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                    />
                    <LinkIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-[#272561] text-white text-xs font-bold hover:bg-[#3B388D] transition-colors"
                  >
                    Apply URL
                  </button>
                </div>
              </form>
            )}

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setIsAvatarModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Overview Stat Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
        <Link
          to="/orders"
          id="stat-total-orders"
          className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex items-center gap-3.5"
        >
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-indigo-50 text-[#272561] flex items-center justify-center shrink-0">
            <Package size={22} />
          </div>
          <div>
            <span className="text-lg sm:text-xl font-extrabold text-slate-900 block">{orders.length}</span>
            <span className="text-[11px] sm:text-xs text-slate-400 font-semibold">Total Orders</span>
          </div>
        </Link>

        <Link
          to="/wishlist"
          id="stat-saved-items"
          className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex items-center gap-3.5"
        >
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center shrink-0">
            <Heart size={22} />
          </div>
          <div>
            <span className="text-lg sm:text-xl font-extrabold text-slate-900 block">{wishlist.length}</span>
            <span className="text-[11px] sm:text-xs text-slate-400 font-semibold">Saved Items</span>
          </div>
        </Link>

        <Link
          to="/addresses"
          id="stat-addresses"
          className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex items-center gap-3.5"
        >
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <MapPin size={22} />
          </div>
          <div>
            <span className="text-lg sm:text-xl font-extrabold text-slate-900 block">
              {user.addresses.length}
            </span>
            <span className="text-[11px] sm:text-xs text-slate-400 font-semibold">Addresses</span>
          </div>
        </Link>

        <div id="stat-rewards" className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-100 shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Sparkles size={22} />
          </div>
          <div>
            <span className="text-lg sm:text-xl font-extrabold text-slate-900 block">1,450</span>
            <span className="text-[11px] sm:text-xs text-slate-400 font-semibold">Reward Points</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Edit Information Form & Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        {/* Left Column: Personal Information Form */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-5 sm:p-7 md:p-8 border border-slate-100 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Personal Information
              </h3>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Update your identity details, email, phone number, and avatar
              </p>
            </div>

            {!isEditing && (
              <button
                id="edit-info-quick-btn"
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 rounded-full border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1.5"
              >
                <Edit3 size={13} /> Edit Info
              </button>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="profile-name-input"
                    type="text"
                    required
                    disabled={!isEditing}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter your full name"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-80 disabled:bg-slate-100 transition-colors"
                  />
                  <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="profile-email-input"
                    type="email"
                    required
                    disabled={!isEditing}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@example.com"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-80 disabled:bg-slate-100 transition-colors"
                  />
                  <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <input
                    id="profile-phone-input"
                    type="tel"
                    disabled={!isEditing}
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1 (555) 000-0000"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-80 disabled:bg-slate-100 transition-colors"
                  />
                  <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              {/* Status / Tagline */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                  Account Status Text
                </label>
                <input
                  id="profile-status-input"
                  type="text"
                  disabled={!isEditing}
                  value={formData.statusText}
                  onChange={(e) => setFormData({ ...formData, statusText: e.target.value })}
                  placeholder="e.g. Active status, VIP Shopper"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-80 disabled:bg-slate-100 transition-colors"
                />
              </div>
            </div>

            {/* Bio / About */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Bio / Style Preferences
              </label>
              <textarea
                id="profile-bio-input"
                rows={2}
                disabled={!isEditing}
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Tell us about your favorite brands and style aesthetics..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-80 disabled:bg-slate-100 transition-colors resize-none"
              />
            </div>

            {/* Action Buttons when editing */}
            {isEditing && (
              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
                <button
                  id="profile-cancel-btn"
                  type="button"
                  onClick={handleCancel}
                  className="px-5 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  id="profile-save-btn"
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#272561] hover:bg-[#3B388D] text-white text-xs font-bold shadow-md shadow-indigo-950/20 transition-all flex items-center gap-1.5"
                >
                  <Check size={14} /> Save Profile Changes
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Right Column: Account Quick Links */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Account Management
            </h4>
            <Link
              to="/orders"
              className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 text-sm font-bold text-slate-700 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Package size={18} className="text-[#272561]" />
                <span>My Orders</span>
              </div>
              <span className="text-xs text-slate-400">{orders.length}</span>
            </Link>

            <Link
              to="/addresses"
              className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 text-sm font-bold text-slate-700 transition-colors"
            >
              <div className="flex items-center gap-3">
                <MapPin size={18} className="text-[#272561]" />
                <span>Saved Addresses</span>
              </div>
              <span className="text-xs text-slate-400">{user.addresses.length}</span>
            </Link>

            <Link
              to="/payment-methods"
              className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 text-sm font-bold text-slate-700 transition-colors"
            >
              <div className="flex items-center gap-3">
                <CreditCard size={18} className="text-[#272561]" />
                <span>Payment Cards</span>
              </div>
              <span className="text-xs text-slate-400">{user.paymentCards.length}</span>
            </Link>

            <Link
              to="/settings"
              className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 text-sm font-bold text-slate-700 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Settings size={18} className="text-[#272561]" />
                <span>Account Settings</span>
              </div>
              <span className="text-xs text-indigo-600 font-semibold">Manage</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
