import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Search, ShoppingBag, Heart, User } from 'lucide-react';
import { useAppSelector } from '../../redux/hooks';

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();
  const cartItems = useAppSelector((state) => state.cart.items);
  const wishlistItems = useAppSelector((state) => state.wishlist.items);

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-4 py-2 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
      <div className="flex items-center justify-around relative">
        {/* Home */}
        <Link
          to="/"
          className={`flex flex-col items-center justify-center p-1.5 transition-colors ${
            isActive('/') ? 'text-[#272561]' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Home size={22} className={isActive('/') ? 'stroke-[2.5]' : 'stroke-[1.8]'} />
          <span className="text-[10px] font-medium mt-0.5">Home</span>
        </Link>

        {/* Search */}
        <Link
          to="/search"
          className={`flex flex-col items-center justify-center p-1.5 transition-colors ${
            isActive('/search') ? 'text-[#272561]' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Search size={22} className={isActive('/search') ? 'stroke-[2.5]' : 'stroke-[1.8]'} />
          <span className="text-[10px] font-medium mt-0.5">Search</span>
        </Link>

        {/* Elevated Floating Cart Button */}
        <div className="-mt-7">
          <Link
            to="/cart"
            className="w-13 h-13 rounded-full bg-[#272561] text-white flex items-center justify-center shadow-lg shadow-indigo-950/30 hover:scale-105 active:scale-95 transition-transform relative border-4 border-white"
            aria-label="Cart"
          >
            <ShoppingBag size={22} className="stroke-[2.2]" />
            {totalCartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                {totalCartCount}
              </span>
            )}
          </Link>
        </div>

        {/* Wishlist */}
        <Link
          to="/wishlist"
          className={`flex flex-col items-center justify-center p-1.5 relative transition-colors ${
            isActive('/wishlist') ? 'text-[#272561]' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className="relative">
            <Heart
              size={22}
              className={
                isActive('/wishlist')
                  ? 'stroke-[2.5] fill-[#272561]'
                  : 'stroke-[1.8]'
              }
            />
            {wishlistItems.length > 0 && (
              <span className="absolute -top-1 -right-2 w-4 h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {wishlistItems.length}
              </span>
            )}
          </div>
          <span className="text-[10px] font-medium mt-0.5">Wishlist</span>
        </Link>

        {/* Profile */}
        <Link
          to="/profile"
          className={`flex flex-col items-center justify-center p-1.5 transition-colors ${
            isActive('/profile') || isActive('/orders') || isActive('/settings')
              ? 'text-[#272561]'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <User
            size={22}
            className={
              isActive('/profile') ? 'stroke-[2.5]' : 'stroke-[1.8]'
            }
          />
          <span className="text-[10px] font-medium mt-0.5">Account</span>
        </Link>
      </div>
    </div>
  );
};
