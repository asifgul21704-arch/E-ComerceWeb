import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShoppingBag,
  Trash2,
  Heart,
  Plus,
  Minus,
  ArrowRight,
  Sparkles,
  Tag,
  ShieldCheck,
  Truck,
  Check,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
  removeFromCart,
  updateQuantity,
  toggleItemSelection,
  selectAllItems,
  setShippingOption,
  applyPromoCode,
  removePromoCode,
} from '../redux/slices/cartSlice';
import { addToWishlist } from '../redux/slices/wishlistSlice';
import { showToast } from '../redux/slices/uiSlice';
import { EmptyState } from '../components/common/EmptyState';

export const CartPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');

  const cart = useAppSelector((state) => state.cart);
  const { isAuthenticated } = useAppSelector((state) => state.user);
  const items = cart.items;

  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login?redirect=%2Fcheckout&msg=auth_required');
      return;
    }
    navigate('/checkout');
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponInput.trim()) {
      dispatch(applyPromoCode(couponInput));
      if (['DISCOUNT50', 'SAVE20', 'LUXE15', 'FREESHIP'].includes(couponInput.toUpperCase().trim())) {
        dispatch(showToast({ message: `Coupon ${couponInput.toUpperCase()} applied!`, type: 'success' }));
        setCouponInput('');
      } else {
        dispatch(showToast({ message: 'Invalid coupon code. Try DISCOUNT50 or SAVE20', type: 'error' }));
      }
    }
  };

  const handleMoveToWishlist = (item: any) => {
    dispatch(addToWishlist(item.product));
    dispatch(removeFromCart(item.id));
    dispatch(showToast({ message: `Moved ${item.product.name} to wishlist`, type: 'info' }));
  };

  if (items.length === 0) {
    return (
      <div className="py-12">
        <EmptyState
          icon={ShoppingBag}
          title="Your Shopping Cart is Empty"
          description="Looks like you haven't added any premium essentials to your bag yet. Explore our latest arrivals and flash deals."
          actionText="Explore Collections"
          actionLink="/shop"
        />
      </div>
    );
  }

  const allSelected = items.every((i) => i.selected);

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Shopping Cart
          </h1>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            You have <strong className="text-slate-900">{items.reduce((a, b) => a + b.quantity, 0)} items</strong> in your bag
          </p>
        </div>

        <Link
          to="/shop"
          className="text-xs md:text-sm font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 self-start sm:self-auto"
        >
          <span>Continue Shopping</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      {/* Main Grid: Cart Items List + Order Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          {/* Select All Bar */}
          <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
            <label className="flex items-center gap-2.5 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={(e) => dispatch(selectAllItems(e.target.checked))}
                className="w-4 h-4 rounded border-slate-300 text-[#272561] focus:ring-indigo-500"
              />
              <span>Select All Items ({items.length})</span>
            </label>

            <span className="text-xs text-slate-400 font-medium hidden sm:inline">
              Delivery options calculated at checkout
            </span>
          </div>

          {/* Cart Items Cards */}
          <div className="space-y-3">
            <AnimatePresence>
              {items.map((item) => {
                const itemEffectivePrice = item.product.discountPrice ?? item.product.price;
                const lineTotal = itemEffectivePrice * item.quantity;

                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-4 sm:p-5 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    {/* Left: Checkbox + Thumbnail + Details */}
                    <div className="flex items-center gap-3.5 w-full sm:w-auto">
                      <input
                        type="checkbox"
                        checked={item.selected}
                        onChange={() => dispatch(toggleItemSelection(item.id))}
                        className="w-4 h-4 rounded border-slate-300 text-[#272561] focus:ring-indigo-500"
                      />

                      <Link
                        to={`/product/${item.product.id}`}
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 flex-shrink-0"
                      >
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="w-full h-full object-cover object-center"
                        />
                      </Link>

                      <div className="space-y-1 flex-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {item.product.brand}
                        </span>
                        <Link
                          to={`/product/${item.product.id}`}
                          className="text-sm font-bold text-slate-900 block hover:text-[#272561] transition-colors line-clamp-1"
                        >
                          {item.product.name}
                        </Link>

                        {/* Variants Chips */}
                        <div className="flex items-center gap-2 pt-0.5">
                          <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-[11px] font-bold text-slate-700">
                            Size: {item.selectedSize}
                          </span>
                          <span className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 text-[11px] font-bold text-slate-700">
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-slate-300"
                              style={{ backgroundColor: item.selectedColor.hex }}
                            />
                            <span>{item.selectedColor.name}</span>
                          </span>
                        </div>

                        {/* Price Display */}
                        <div className="flex items-baseline gap-2 pt-1 sm:hidden">
                          <span className="text-sm font-extrabold text-slate-950">
                            ${itemEffectivePrice.toFixed(2)}
                          </span>
                          {item.product.discountPrice && (
                            <span className="text-xs text-slate-400 line-through">
                              ${item.product.price.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Quantity Stepper, Line Total, Actions */}
                    <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-50">
                      {/* Quantity Stepper */}
                      <div className="flex items-center bg-slate-100 rounded-full p-1 border border-slate-200">
                        <button
                          onClick={() =>
                            dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))
                          }
                          className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-slate-600 hover:text-slate-900 shadow-sm"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))
                          }
                          className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-slate-600 hover:text-slate-900 shadow-sm"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      {/* Line Total (Desktop) */}
                      <div className="text-right min-w-[80px] hidden sm:block">
                        <span className="text-base font-black text-slate-950 block">
                          ${lineTotal.toFixed(2)}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          ${itemEffectivePrice.toFixed(2)} / item
                        </span>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleMoveToWishlist(item)}
                          title="Move to Wishlist"
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                        >
                          <Heart size={18} />
                        </button>
                        <button
                          onClick={() => dispatch(removeFromCart(item.id))}
                          title="Remove item"
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-slate-100 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-4 space-y-6 sticky top-24">
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
              Order Summary
            </h3>

            {/* Price Calculations */}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-bold text-slate-900">${cart.subtotal.toFixed(2)}</span>
              </div>

              {cart.promoCode && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span className="flex items-center gap-1">
                    <Tag size={13} /> Coupon ({cart.promoCode} -{cart.discountPercent}%)
                  </span>
                  <span>-${cart.discountAmount.toFixed(2)}</span>
                </div>
              )}

              {/* Shipping Selection */}
              <div className="pt-2 border-t border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Shipping Method
                </span>
                <div className="space-y-2">
                  <label
                    className={`flex items-center justify-between p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                      cart.shippingOption === 'standard'
                        ? 'border-[#272561] bg-indigo-50/50 font-bold'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="shipping"
                        checked={cart.shippingOption === 'standard'}
                        onChange={() => dispatch(setShippingOption('standard'))}
                        className="text-[#272561] focus:ring-indigo-500"
                      />
                      <span>Standard Ground (3-5 Days)</span>
                    </div>
                    <span>{cart.subtotal > 100 ? 'FREE' : '$9.99'}</span>
                  </label>

                  <label
                    className={`flex items-center justify-between p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                      cart.shippingOption === 'express'
                        ? 'border-[#272561] bg-indigo-50/50 font-bold'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="shipping"
                        checked={cart.shippingOption === 'express'}
                        onChange={() => dispatch(setShippingOption('express'))}
                        className="text-[#272561] focus:ring-indigo-500"
                      />
                      <span>Express Air (1-2 Days)</span>
                    </div>
                    <span>$15.00</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-between text-slate-600 pt-2 border-t border-slate-100">
                <span>Estimated Tax (8%)</span>
                <span className="font-bold text-slate-900">${cart.taxAmount.toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-baseline text-base pt-3 border-t-2 border-slate-100">
                <span className="font-extrabold text-slate-900">Total</span>
                <span className="text-2xl font-black text-[#272561]">
                  ${cart.total.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Promo Code Input */}
            <div className="pt-2">
              {cart.promoCode ? (
                <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold">
                    <Check size={16} className="text-emerald-600" />
                    <span>Coupon <strong>{cart.promoCode}</strong> Active</span>
                  </div>
                  <button
                    onClick={() => dispatch(removePromoCode())}
                    className="text-rose-600 font-bold hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Coupon code (e.g. DISCOUNT50)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase font-bold focus:outline-none focus:border-indigo-400"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-[#272561] text-white rounded-xl text-xs font-bold hover:bg-[#3B388D] transition-colors shadow-sm"
                  >
                    Apply
                  </button>
                </form>
              )}

              {/* Promo Quick suggestions */}
              <div className="flex gap-1.5 pt-2 flex-wrap">
                {['DISCOUNT50', 'SAVE20', 'FREESHIP'].map((code) => (
                  <button
                    key={code}
                    onClick={() => {
                      dispatch(applyPromoCode(code));
                      dispatch(showToast({ message: `Applied ${code}!`, type: 'success' }));
                    }}
                    className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md hover:bg-indigo-100"
                  >
                    +{code}
                  </button>
                ))}
              </div>
            </div>

            {/* Checkout CTA */}
            <button
              onClick={handleProceedToCheckout}
              className="w-full py-4 px-6 rounded-2xl bg-[#272561] hover:bg-[#3B388D] text-white font-extrabold text-sm md:text-base flex items-center justify-center gap-2 shadow-xl shadow-indigo-950/20 active:scale-98 transition-all"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={18} />
            </button>

            {/* Guarantees */}
            <div className="flex items-center justify-center gap-4 text-xs text-slate-400 pt-2 font-medium">
              <div className="flex items-center gap-1">
                <ShieldCheck size={14} className="text-emerald-500" />
                <span>SSL Encrypted</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1">
                <Truck size={14} className="text-indigo-500" />
                <span>Express Dispatch</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
