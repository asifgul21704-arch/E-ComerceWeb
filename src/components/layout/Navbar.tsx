import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  Search,
  ShoppingBag,
  Heart,
  MapPin,
  Bell,
  X,
  ChevronDown,
  Sparkles,
  ArrowRight,
  Clock,
  TrendingUp,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import {
  toggleSidebar,
  toggleMobileDrawer,
  toggleSearchOverlay,
  showToast,
} from '../../redux/slices/uiSlice';
import { logoutUser } from '../../redux/slices/userSlice';
import { setSearchQuery } from '../../redux/slices/productSlice';
import { CATEGORIES } from '../../data/mockData';
import { User, LogIn, Shield, LogOut } from 'lucide-react';

export const Navbar: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchInput, setSearchInput] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isCategoriesDropdownOpen, setIsCategoriesDropdownOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  const user = useAppSelector((state) => state.user.profile);
  const isAuthenticated = useAppSelector((state) => state.user.isAuthenticated);
  const cartItems = useAppSelector((state) => state.cart.items);
  const cartSubtotal = useAppSelector((state) => state.cart.subtotal);
  const wishlistItems = useAppSelector((state) => state.wishlist.items);
  const recentSearches = useAppSelector((state) => state.products.recentSearches);
  const searchSuggestions = useAppSelector((state) => state.products.searchSuggestions);

  const allProducts = useAppSelector((state) => state.products.items);
  const categories = useAppSelector((state) => state.products.categories);
  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Live matched products based on search input
  const matchingProducts = searchInput.trim()
    ? allProducts
        .filter(
          (p) =>
            p.name.toLowerCase().includes(searchInput.toLowerCase()) ||
            p.category.toLowerCase().includes(searchInput.toLowerCase()) ||
            p.brand.toLowerCase().includes(searchInput.toLowerCase())
        )
        .slice(0, 4)
    : [];

  // Close search suggestions on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(e.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e?: React.FormEvent, term?: string) => {
    if (e) e.preventDefault();
    const query = (term || searchInput).trim();
    if (query) {
      dispatch(setSearchQuery(query));
      setIsSearchFocused(false);
      setIsMobileSearchOpen(false);
      navigate(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Shop', path: '/shop' },
    { label: 'Categories', path: '/categories', hasDropdown: true },
    { label: 'Deals', path: '/shop?filter=deals', badge: '50% OFF' },
    { label: 'New Arrivals', path: '/shop?filter=new' },
  ];

  return (
    <header id="main-header" className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-all">
      {/* Main Responsive Header Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20 gap-2 sm:gap-4 md:gap-8">
          {/* Left: Hamburger & Brand Logo */}
          <div className="flex items-center gap-1.5 sm:gap-3 md:gap-4 shrink-0">
            <button
              id="header-sidebar-toggle-btn"
              onClick={() => {
                if (window.innerWidth < 768) {
                  dispatch(toggleMobileDrawer());
                } else {
                  dispatch(toggleSidebar());
                }
              }}
              aria-label="Open Navigation Menu"
              className="p-2 sm:p-2.5 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-[#272561] active:bg-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <Menu size={22} className="stroke-[2.2]" />
            </button>

            <Link to="/" id="header-brand-logo" className="flex items-center gap-2 group">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-[#1E1B4B] to-[#3B388D] flex items-center justify-center text-white shadow-md shadow-indigo-950/20 group-hover:scale-105 transition-transform shrink-0">
                <ShoppingBag size={18} className="sm:w-5 sm:h-5 stroke-[2.2]" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-lg sm:text-xl md:text-2xl tracking-tight text-slate-950 leading-tight">
                  Luxe<span className="text-[#272561]">Mart</span>
                </span>
                <span className="text-[9px] uppercase tracking-widest text-indigo-600 font-bold -mt-0.5 hidden sm:block">
                  Modern Retail
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Center Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              if (link.hasDropdown) {
                return (
                  <div
                    key={link.path}
                    className="relative"
                    onMouseEnter={() => setIsCategoriesDropdownOpen(true)}
                    onMouseLeave={() => setIsCategoriesDropdownOpen(false)}
                  >
                    <button
                      className={`flex items-center gap-1 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                        isActive || isCategoriesDropdownOpen
                          ? 'text-[#272561] bg-indigo-50/70'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {link.label}
                      <ChevronDown size={14} className={`transition-transform duration-200 ${isCategoriesDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Mega Dropdown for Categories */}
                    {isCategoriesDropdownOpen && (
                      <div className="absolute top-full left-0 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="text-xs font-bold uppercase tracking-wider text-slate-400 px-3 py-2">
                          Browse Collections
                        </div>
                        <div className="grid grid-cols-1 gap-1">
                          {categories.filter(c => c.slug !== 'all').map((cat) => (
                            <Link
                              key={cat.id}
                              to={`/category/${cat.slug}`}
                              onClick={() => setIsCategoriesDropdownOpen(false)}
                              className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 text-slate-700 hover:text-[#272561] transition-colors"
                            >
                              <div className="flex items-center gap-2.5">
                                <span className={`w-8 h-8 rounded-lg ${cat.colorBg || 'bg-indigo-50 text-indigo-700'} flex items-center justify-center text-xs font-bold`}>
                                  {cat.name.charAt(0)}
                                </span>
                                <span className="text-sm font-semibold">{cat.name}</span>
                              </div>
                              <span className="text-xs text-slate-400 font-medium">
                                {cat.productCount ? `${cat.productCount} items` : 'Explore'}
                              </span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'text-[#272561] bg-indigo-50/80 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {link.label}
                    {link.badge && (
                      <span className="text-[10px] bg-rose-500 text-white font-extrabold px-1.5 py-0.5 rounded-full shadow-sm">
                        {link.badge}
                      </span>
                    )}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Search Bar (Desktop / Tablet) */}
          <div ref={searchContainerRef} className="relative flex-1 max-w-xs md:max-w-md hidden sm:block">
            <form onSubmit={(e) => handleSearchSubmit(e)} className="relative">
              <input
                id="desktop-search-input"
                type="text"
                placeholder="Search products, brands, categories..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                className="w-full pl-10 pr-10 py-2.5 bg-slate-100/90 hover:bg-slate-100 focus:bg-white text-slate-800 placeholder-slate-400 rounded-full text-sm font-medium border border-transparent focus:border-indigo-300 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
              />
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                >
                  <X size={16} />
                </button>
              )}
            </form>

            {/* Live Autocomplete Suggestions Box */}
            {isSearchFocused && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 p-4 z-50 animate-in fade-in duration-150">
                {/* Recent Searches */}
                {recentSearches.length > 0 && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <Clock size={12} /> Recent Searches
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {recentSearches.map((term, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            setSearchInput(term);
                            handleSearchSubmit(undefined, term);
                          }}
                          className="px-3 py-1 bg-slate-100 hover:bg-indigo-50 hover:text-[#272561] text-slate-600 rounded-full text-xs font-medium transition-colors"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Trending Suggestions */}
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
                    <TrendingUp size={12} /> Popular Suggestions
                  </span>
                  <div className="space-y-1">
                    {searchSuggestions.slice(0, 5).map((sug, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setSearchInput(sug);
                          handleSearchSubmit(undefined, sug);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-slate-50 hover:text-[#272561] flex items-center justify-between transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <Search size={14} className="text-slate-400" />
                          {sug}
                        </span>
                        <ArrowRight size={14} className="text-slate-300" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Action Icons & User Profile */}
          <div className="flex items-center gap-1 sm:gap-2 md:gap-3 shrink-0">
            {/* Mobile Search Toggle Button */}
            <button
              id="mobile-search-toggle-btn"
              onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
              className="sm:hidden p-2 rounded-full text-slate-700 hover:bg-slate-100 active:bg-slate-200 transition-colors"
              aria-label="Search"
            >
              {isMobileSearchOpen ? <X size={20} /> : <Search size={20} />}
            </button>

            {/* Location Pill (Desktop) */}
            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100/80 text-slate-600 text-xs font-medium">
              <MapPin size={14} className="text-indigo-600" />
              <span>San Francisco</span>
            </div>

            {/* Wishlist Button */}
            <Link
              to="/wishlist"
              id="header-wishlist-link"
              className="relative p-2 sm:p-2.5 rounded-full text-slate-700 hover:text-[#272561] hover:bg-indigo-50/80 transition-colors"
              aria-label="Wishlist"
            >
              <Heart size={20} className={wishlistItems.length > 0 ? 'fill-rose-500 text-rose-500' : ''} />
              {wishlistItems.length > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Cart Button */}
            <Link
              to="/cart"
              id="header-cart-link"
              className="flex items-center gap-1.5 p-2 sm:px-3 sm:py-2 rounded-full bg-indigo-50/80 hover:bg-indigo-100 text-[#272561] transition-all group"
              aria-label="Shopping Cart"
            >
              <div className="relative">
                <ShoppingBag size={20} className="stroke-[2.2]" />
                {totalCartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#272561] text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm">
                    {totalCartCount}
                  </span>
                )}
              </div>
              <span className="text-xs font-bold hidden md:inline">
                ${cartSubtotal.toFixed(2)}
              </span>
            </Link>

            {/* Profile Dropdown */}
            <div ref={profileDropdownRef} className="relative">
              {isAuthenticated ? (
                <button
                  id="header-profile-btn"
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  className="flex items-center gap-1.5 p-1 sm:pr-2.5 rounded-full hover:bg-slate-100 transition-colors focus:outline-none"
                  aria-label="User Account Menu"
                >
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover ring-2 ring-indigo-200"
                  />
                  <span className="text-xs font-bold text-slate-800 hidden md:inline truncate max-w-[90px]">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown size={14} className="text-slate-400 hidden md:block" />
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <Link
                    to="/login"
                    id="header-login-btn"
                    className="px-3 py-1.5 rounded-full text-xs font-bold text-[#272561] hover:bg-indigo-50 transition-colors flex items-center gap-1.5"
                  >
                    <LogIn size={14} />
                    <span>Sign In</span>
                  </Link>
                  <button
                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                    className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
                    aria-label="Quick options"
                  >
                    <ChevronDown size={14} />
                  </button>
                </div>
              )}

              {isProfileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 p-2 z-50 animate-in fade-in duration-150">
                  {isAuthenticated ? (
                    <>
                      <div className="p-3 border-b border-slate-100 flex items-center gap-3">
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-100 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                            {user.role === 'admin' && (
                              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-800 rounded">Admin</span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        </div>
                      </div>
                      <div className="py-1">
                        {user.role === 'admin' && (
                          <Link
                            to="/admin/dashboard"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="block px-3 py-2 text-sm text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-xl font-bold flex items-center gap-2 mb-1"
                          >
                            <Shield size={16} />
                            <span>Admin Dashboard</span>
                          </Link>
                        )}
                        <Link
                          to="/account/profile"
                          onClick={() => setIsProfileDropdownOpen(false)}
                          className="block px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-xl font-medium"
                        >
                          My Profile & Photo
                        </Link>
                        <Link
                          to="/orders"
                          onClick={() => setIsProfileDropdownOpen(false)}
                          className="block px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-xl font-medium"
                        >
                          My Orders
                        </Link>
                        <Link
                          to="/wishlist"
                          onClick={() => setIsProfileDropdownOpen(false)}
                          className="block px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-xl font-medium"
                        >
                          My Wishlist
                        </Link>
                        <Link
                          to="/settings"
                          onClick={() => setIsProfileDropdownOpen(false)}
                          className="block px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-xl font-medium"
                        >
                          Account Settings
                        </Link>
                      </div>
                      <div className="pt-1 border-t border-slate-100">
                        <button
                          onClick={() => {
                            dispatch(logoutUser());
                            dispatch(showToast({ message: 'Signed out successfully', type: 'info' }));
                            setIsProfileDropdownOpen(false);
                            navigate('/login');
                          }}
                          className="w-full text-left px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 rounded-xl font-semibold flex items-center gap-2"
                        >
                          <LogOut size={16} />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="p-3 border-b border-slate-100 text-center">
                        <p className="text-xs text-slate-500 font-medium mb-2.5">Sign in to manage orders & saved items</p>
                        <Link
                          to="/login"
                          onClick={() => setIsProfileDropdownOpen(false)}
                          className="block w-full py-2 bg-[#272561] text-white text-xs font-bold rounded-xl text-center shadow-md shadow-indigo-950/20 hover:bg-[#1E1B4B]"
                        >
                          Customer Sign In
                        </Link>
                        <div className="mt-2 text-center">
                          <Link
                            to="/signup"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="text-xs text-[#272561] font-semibold hover:underline"
                          >
                            New customer? Create account
                          </Link>
                        </div>
                      </div>
                      <div className="py-1">
                        <Link
                          to="/admin/login"
                          onClick={() => setIsProfileDropdownOpen(false)}
                          className="block px-3 py-2 text-xs text-amber-700 hover:bg-amber-50 rounded-xl font-bold flex items-center gap-2"
                        >
                          <Shield size={14} />
                          <span>Store Admin Portal</span>
                        </Link>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Expandable Search Bar */}
        {isMobileSearchOpen && (
          <div className="sm:hidden pb-3 pt-1 animate-in slide-in-from-top-2 duration-200">
            <form onSubmit={(e) => handleSearchSubmit(e)} className="relative">
              <input
                id="mobile-search-input"
                type="text"
                autoFocus
                placeholder="Search fashion, shoes, bags..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-slate-100 text-slate-800 placeholder-slate-400 rounded-full text-sm font-medium border border-indigo-200 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
              />
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  <X size={16} />
                </button>
              )}
            </form>
          </div>
        )}
      </div>
    </header>
  );
};
