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
  X,
  Package,
  MapPin,
  CreditCard,
  UserCheck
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

              {/* User Avatar & Status Card */}
              <Link
                to="/profile"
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
                    <span>{user.statusText}</span>
                  </div>
                </div>
              </Link>
            </div>

            {/* Menu Items */}
            <div className="px-4 py-4 flex-1 space-y-1">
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

            {/* Sign Out / Bottom Section */}
            <div className="p-4 border-t border-indigo-500/20 bg-black/10">
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-500/20 hover:text-rose-100 transition-all duration-200"
              >
                <LogOut size={19} />
                <span>Sign Out</span>
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
