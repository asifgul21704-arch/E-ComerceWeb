import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  ShoppingBag,
  Heart,
  Search,
  Settings,
  LogOut,
  LogIn,
  Shield,
  X,
  Package,
  MapPin,
  CreditCard,
  UserCheck,
  UserPlus
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { setSidebarOpen, setMobileDrawerOpen, showToast } from '../../redux/slices/uiSlice';
import { logoutUser } from '../../redux/slices/userSlice';

export const SidebarDrawer: React.FC = () => {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  const isSidebarOpen = useAppSelector((state) => state.ui.isSidebarOpen);
  const isMobileDrawerOpen = useAppSelector((state) => state.ui.isMobileDrawerOpen);
  const isOpen = isSidebarOpen || isMobileDrawerOpen;

  const user = useAppSelector((state) => state.user.profile);
  const isAuthenticated = useAppSelector((state) => state.user.isAuthenticated);
  const cartItemCount = useAppSelector((state) => 
    state.cart.items.reduce((acc, item) => acc + item.quantity, 0)
  );
  const wishlistItemCount = useAppSelector((state) => state.wishlist.items.length);

  const closeDrawer = () => {
    dispatch(setSidebarOpen(false));
    dispatch(setMobileDrawerOpen(false));
  };

  const handleSignOut = () => {
    dispatch(logoutUser());
    dispatch(showToast({ message: 'Signed out successfully', type: 'info' }));
    closeDrawer();
    navigate('/login');
  };

  const navItems = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Your Cart', path: '/cart', icon: ShoppingBag, badge: cartItemCount },
    { label: 'Wishlist', path: '/wishlist', icon: Heart, badge: wishlistItemCount },
    { label: 'Search', path: '/search', icon: Search },
    { label: 'Orders', path: '/orders', icon: Package },
    { label: 'Saved Addresses', path: '/addresses', icon: MapPin },
    { label: 'Payment Methods', path: '/payment-methods', icon: CreditCard },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 transition-opacity"
          />

          {/* Indigo Drawer Container matching the reference image */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed top-0 left-0 bottom-0 w-[300px] sm:w-[340px] z-50 bg-[#272561] text-white flex flex-col justify-between shadow-2xl overflow-y-auto"
          >
            {/* Top Profile Header */}
            <div className="p-6 border-b border-indigo-500/20">
              <div className="flex items-center justify-between mb-6">
                <Link to="/" onClick={closeDrawer} className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-indigo-200">
                    <ShoppingBag size={18} />
                  </div>
                  <span className="font-extrabold text-lg tracking-tight text-white">
                    Luxe<span className="text-indigo-300">Mart</span>
                  </span>
                </Link>
                <button
                  onClick={closeDrawer}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {/* User Avatar & Status Card / Sign In Action */}
              {isAuthenticated ? (
                <Link
                  to="/account/profile"
                  onClick={closeDrawer}
                  className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/10 hover:bg-white/15 transition-all duration-200 border border-white/10 group"
                >
                  <div className="relative">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-12 h-12 rounded-full object-cover ring-2 ring-indigo-400/40"
                    />
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-[#272561] rounded-full" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-white truncate group-hover:text-indigo-200 transition-colors">
                      {user.name}
                    </h4>
                    <div className="flex items-center gap-1.5 text-xs text-emerald-300 font-medium">
                      <UserCheck size={12} />
                      <span>{user.statusText || 'Active Customer'}</span>
                    </div>
                  </div>
                </Link>
              ) : (
                <div className="space-y-2">
                  <Link
                    to="/login"
                    onClick={closeDrawer}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white text-[#272561] font-bold text-xs shadow-md hover:bg-indigo-50 transition-colors"
                  >
                    <LogIn size={15} />
                    <span>Sign In to Account</span>
                  </Link>
                  <Link
                    to="/signup"
                    onClick={closeDrawer}
                    className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-white/10 text-white font-medium text-xs hover:bg-white/20 transition-colors"
                  >
                    <UserPlus size={14} />
                    <span>Create New Account</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Menu Items */}
            <div className="px-4 py-4 flex-1 space-y-1">
              {user.role === 'admin' && (
                <Link
                  to="/admin/dashboard"
                  onClick={closeDrawer}
                  className="flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold bg-amber-500/20 border border-amber-400/30 text-amber-200 mb-3 hover:bg-amber-500/30 transition-all"
                >
                  <div className="flex items-center gap-3.5">
                    <Shield size={19} className="text-amber-400" />
                    <span>Admin Dashboard</span>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider bg-amber-400 text-slate-950 font-black px-1.5 py-0.5 rounded">
                    Admin
                  </span>
                </Link>
              )}

              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={closeDrawer}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-white/15 text-white font-semibold shadow-inner'
                        : 'text-indigo-100/80 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <Icon
                        size={19}
                        className={isActive ? 'text-indigo-300' : 'text-indigo-200/70'}
                      />
                      <span>{item.label}</span>
                    </div>

                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-indigo-500 text-white shadow-sm">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Bottom Section */}
            <div className="p-4 border-t border-indigo-500/20 bg-black/10 space-y-1.5">
              {isAuthenticated ? (
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-500/20 hover:text-rose-100 transition-all duration-200"
                >
                  <LogOut size={19} />
                  <span>Sign Out</span>
                </button>
              ) : (
                <Link
                  to="/admin/login"
                  onClick={closeDrawer}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-indigo-300/80 hover:bg-white/10 hover:text-indigo-200 transition-all duration-200"
                >
                  <Shield size={16} />
                  <span>Store Admin Portal</span>
                </Link>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
