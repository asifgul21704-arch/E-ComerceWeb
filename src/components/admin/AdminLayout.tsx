import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { logoutUser } from '../../redux/slices/userSlice';
import { api } from '../../services/api';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  Users,
  Boxes,
  TicketPercent,
  Image as ImageIcon,
  MessageSquare,
  BarChart3,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
  Bell,
  Search,
  Sparkles,
} from 'lucide-react';

interface Props {
  children?: React.ReactNode;
}

export const AdminLayout: React.FC<Props> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { profile } = useAppSelector((state) => state.user);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Products', path: '/admin/products', icon: Package },
    { label: 'Categories', path: '/admin/categories', icon: FolderTree },
    { label: 'Orders', path: '/admin/orders', icon: ShoppingBag },
    { label: 'Inventory', path: '/admin/inventory', icon: Boxes },
    { label: 'Customers', path: '/admin/customers', icon: Users },
    { label: 'Coupons', path: '/admin/coupons', icon: TicketPercent },
    { label: 'Banners', path: '/admin/banners', icon: ImageIcon },
    { label: 'Reviews', path: '/admin/reviews', icon: MessageSquare },
    { label: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
    { label: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await api.logout();
    dispatch(logoutUser());
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col md:flex-row antialiased font-sans">
      {/* Mobile Header Bar */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-neutral-900 border-b border-neutral-800 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center font-bold text-neutral-950 text-base shadow-sm">
            L
          </div>
          <span className="font-bold text-white tracking-wide text-sm">LuxeMart <span className="text-amber-400 font-mono text-xs px-1.5 py-0.5 rounded bg-amber-400/10">ADMIN</span></span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 text-neutral-400 hover:text-white rounded-lg bg-neutral-800 focus:outline-none"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Admin Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 md:z-30 w-64 h-screen bg-neutral-900/95 backdrop-blur-md border-r border-neutral-800/80 flex flex-col justify-between transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full overflow-y-auto">
          {/* Logo & Brand Header */}
          <div className="p-5 border-b border-neutral-800 flex items-center justify-between">
            <Link to="/admin/dashboard" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center font-black text-neutral-950 text-lg shadow-md group-hover:scale-105 transition-transform">
                L
              </div>
              <div>
                <div className="font-bold text-white text-base tracking-tight leading-none flex items-center gap-1.5">
                  LuxeMart
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/30">
                    PRO
                  </span>
                </div>
                <div className="text-[11px] text-neutral-400 font-medium tracking-wide mt-1 flex items-center gap-1">
                  <ShieldCheck size={12} className="text-emerald-400" /> Admin Workspace
                </div>
              </div>
            </Link>
            <button
              onClick={() => setMobileOpen(false)}
              className="md:hidden text-neutral-400 hover:text-white p-1 rounded-md"
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation Items */}
          <div className="px-3 py-4 space-y-1 flex-1">
            <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-neutral-300">
              Management Suite
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path || (item.path === '/admin/dashboard' && location.pathname === '/admin');
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-amber-500 text-neutral-950 font-semibold shadow-md shadow-amber-500/10'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-800/80'
                  }`}
                >
                  <Icon size={16} className={isActive ? 'text-neutral-950' : 'text-neutral-400'} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Sidebar Footer Controls */}
          <div className="p-3 border-t border-neutral-800 bg-neutral-900/40 space-y-2">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-neutral-300 hover:text-white hover:bg-neutral-800 transition"
            >
              <span className="flex items-center gap-2">
                <Sparkles size={14} className="text-amber-400" /> View Live Store
              </span>
              <ExternalLink size={13} className="text-neutral-300" />
            </Link>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-800/60 border border-neutral-700/50">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <img
                  src={profile.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                  alt="Admin Avatar"
                  className="w-8 h-8 rounded-full object-cover border border-neutral-700 shrink-0"
                />
                <div className="truncate">
                  <div className="text-xs font-medium text-white truncate">{profile.name}</div>
                  <div className="text-[10px] text-amber-400 truncate">Administrator</div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                title="Sign out of Admin"
                className="p-1.5 text-neutral-400 hover:text-rose-400 hover:bg-neutral-800 rounded-lg transition"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Admin Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-neutral-950 overflow-x-hidden">
        {/* Admin Top Bar */}
        <header className="hidden md:flex items-center justify-between px-8 py-4 bg-neutral-900/50 backdrop-blur-sm border-b border-neutral-800 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-neutral-400">
              <span>Admin</span>
              <span>/</span>
              <span className="text-white font-medium capitalize">
                {location.pathname.replace('/admin/', '').replace('/', '') || 'Dashboard'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Backend Connected
            </div>

            <Link
              to="/"
              target="_blank"
              className="text-xs font-medium text-neutral-300 hover:text-white px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 flex items-center gap-1.5 transition"
            >
              <ExternalLink size={13} /> Open Storefront
            </Link>
          </div>
        </header>

        {/* Dynamic Admin View */}
        <main className="p-4 sm:p-6 md:p-8 flex-1 max-w-7xl w-full mx-auto">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
};
