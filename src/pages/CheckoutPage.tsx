import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  CheckCircle,
  Plus,
  ArrowRight,
  ChevronRight,
  Lock,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { createOrder } from '../redux/slices/orderSlice';
import { clearCart, setShippingOption } from '../redux/slices/cartSlice';
import { showToast } from '../redux/slices/uiSlice';
import { CreditCardGraphic } from '../components/common/CreditCardGraphic';
import { Order } from '../types';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const cart = useAppSelector((state) => state.cart);
  const user = useAppSelector((state) => state.user);
  const addresses = user.addresses;
  const profile = user.profile;

  // Address state
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    addresses.find((a) => a.isDefault)?.id || addresses[0]?.id || 'addr-1'
  );
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: profile.name,
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    phone: profile.phone,
    type: 'Home' as const,
    isDefault: false,
  });

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'paypal' | 'googlepay' | 'cod'>('card');
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '•••• •••• •••• 4242',
    cardHolder: profile.name.toUpperCase(),
    expiryDate: '12/28',
    cvv: '923',
    cardType: 'mastercard' as const,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0];

  const handlePlaceOrder = () => {
    if (cart.items.length === 0) {
      dispatch(showToast({ message: 'Your cart is empty', type: 'error' }));
      navigate('/shop');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const orderId = `ORD-${Date.now().toString().slice(-6)}`;
      const newOrder: Order = {
        id: orderId,
        orderNumber: `#${orderId}`,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        items: cart.items,
        subtotal: cart.subtotal,
        discount: cart.discountAmount,
        shipping: cart.shippingCost,
        tax: cart.taxAmount,
        total: cart.total,
        status: 'Processing',
        shippingAddress: selectedAddress,
        paymentMethod: {
          type: paymentMethod,
          title:
            paymentMethod === 'card'
              ? 'Credit Card (Mastercard)'
              : paymentMethod === 'paypal'
              ? 'PayPal Express'
              : paymentMethod === 'googlepay'
              ? 'Google Pay'
              : 'Cash on Delivery',
          details: paymentMethod === 'card' ? 'Ending in 4242' : undefined,
        },
        shippingMethod: {
          type: cart.shippingOption,
          title: cart.shippingOption === 'express' ? 'Express Air' : 'Standard Ground',
          price: cart.shippingCost,
          estimatedDays: cart.shippingOption === 'express' ? '1-2 Days' : '3-5 Days',
        },
        estimatedDelivery: 'In 3-5 Business Days',
        trackingTimeline: [
          {
            status: 'Confirmed',
            date: 'Just now',
            completed: true,
            description: 'Order confirmed and payment validated',
          },
          {
            status: 'Processing',
            date: 'Pending',
            completed: true,
            description: 'Item being packed in our fulfillment center',
          },
        ],
      };

      dispatch(createOrder(newOrder));
      dispatch(clearCart());
      setIsSubmitting(false);
      dispatch(showToast({ message: 'Order placed successfully!', type: 'success' }));
      navigate(`/order-success/${orderId}`);
    }, 1000);
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-slate-400">
        <Link to="/cart" className="hover:text-slate-700">Cart</Link>
        <ChevronRight size={14} />
        <span className="text-[#272561] font-bold">Checkout & Payment</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Checkout Steps */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. SHIPPING ADDRESS */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5 text-[#272561]">
                <div className="w-8 h-8 rounded-full bg-[#272561] text-white flex items-center justify-center font-bold text-xs">
                  1
                </div>
                <h3 className="font-extrabold text-lg text-slate-900">
                  Shipping Address
                </h3>
              </div>
              <button
                onClick={() => setShowNewAddressForm(!showNewAddressForm)}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
              >
                <Plus size={14} /> Add New Address
              </button>
            </div>

            {/* Saved Addresses List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {addresses.map((addr) => {
                const isSelected = selectedAddressId === addr.id;
                return (
                  <div
                    key={addr.id}
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer relative ${
                      isSelected
                        ? 'border-[#272561] bg-indigo-50/40 shadow-sm'
                        : 'border-slate-200/80 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-extrabold text-slate-900">
                        {addr.type}
                      </span>
                      {isSelected && (
                        <CheckCircle size={18} className="text-[#272561] fill-indigo-100" />
                      )}
                    </div>
                    <p className="text-xs text-slate-700 font-medium">{addr.fullName}</p>
                    <p className="text-xs text-slate-500 leading-tight mt-0.5">
                      {addr.addressLine}, {addr.city}, {addr.state} {addr.postalCode}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">{addr.phone}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. SHIPPING METHOD */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5 text-[#272561] pb-3 border-b border-slate-100">
              <div className="w-8 h-8 rounded-full bg-[#272561] text-white flex items-center justify-center font-bold text-xs">
                2
              </div>
              <h3 className="font-extrabold text-lg text-slate-900">
                Delivery Options
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start justify-between ${
                  cart.shippingOption === 'standard'
                    ? 'border-[#272561] bg-indigo-50/40'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="shipping_co"
                    checked={cart.shippingOption === 'standard'}
                    onChange={() => dispatch(setShippingOption('standard'))}
                    className="mt-1 text-[#272561] focus:ring-indigo-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Standard Ground</span>
                    <span className="text-[11px] text-slate-500">Delivers in 3-5 Business Days</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-900">
                  {cart.subtotal > 100 ? 'FREE' : '$9.99'}
                </span>
              </label>

              <label
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start justify-between ${
                  cart.shippingOption === 'express'
                    ? 'border-[#272561] bg-indigo-50/40'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="shipping_co"
                    checked={cart.shippingOption === 'express'}
                    onChange={() => dispatch(setShippingOption('express'))}
                    className="mt-1 text-[#272561] focus:ring-indigo-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Express Air</span>
                    <span className="text-[11px] text-slate-500">Delivers in 1-2 Business Days</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-900">$15.00</span>
              </label>
            </div>
          </div>

          {/* 3. PAYMENT METHOD */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center gap-2.5 text-[#272561] pb-3 border-b border-slate-100">
              <div className="w-8 h-8 rounded-full bg-[#272561] text-white flex items-center justify-center font-bold text-xs">
                3
              </div>
              <h3 className="font-extrabold text-lg text-slate-900">
                Payment Information
              </h3>
            </div>

            {/* Payment Method Selector Pills */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {[
                { id: 'card', label: 'Credit Card', icon: CreditCard },
                { id: 'paypal', label: 'PayPal', icon: ShieldCheck },
                { id: 'googlepay', label: 'Google Pay', icon: Lock },
                { id: 'cod', label: 'Cash on Delivery', icon: Truck },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setPaymentMethod(m.id as any)}
                  className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all border flex items-center gap-2 ${
                    paymentMethod === m.id
                      ? 'bg-[#272561] text-white border-[#272561] shadow-md shadow-indigo-950/20'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <m.icon size={15} />
                  <span>{m.label}</span>
                </button>
              ))}
            </div>

            {/* Credit Card Graphic and Form */}
            {paymentMethod === 'card' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pt-2">
                <div className="md:col-span-5 flex justify-center">
                  <CreditCardGraphic
                    cardNumber={cardDetails.cardNumber}
                    cardHolder={cardDetails.cardHolder}
                    expiryDate={cardDetails.expiryDate}
                    cardType="Mastercard"
                  />
                </div>

                <div className="md:col-span-7 space-y-3">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Card Number
                    </label>
                    <input
                      type="text"
                      value={cardDetails.cardNumber}
                      onChange={(e) =>
                        setCardDetails({ ...cardDetails, cardNumber: e.target.value })
                      }
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold font-mono tracking-wider focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      value={cardDetails.cardHolder}
                      onChange={(e) =>
                        setCardDetails({ ...cardDetails, cardHolder: e.target.value.toUpperCase() })
                      }
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        value={cardDetails.expiryDate}
                        onChange={(e) =>
                          setCardDetails({ ...cardDetails, expiryDate: e.target.value })
                        }
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:border-indigo-400"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        CVV / CVC
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        value={cardDetails.cvv}
                        onChange={(e) =>
                          setCardDetails({ ...cardDetails, cvv: e.target.value })
                        }
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:border-indigo-400"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Order Review Sidebar */}
        <div className="lg:col-span-4 space-y-6 sticky top-24">
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
            <h3 className="text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
              Items in Order ({cart.items.length})
            </h3>

            {/* Mini items list */}
            <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
              {cart.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-100"
                  />
                  <div className="flex-1 min-w-0">
                    <h5 className="text-xs font-bold text-slate-900 truncate">
                      {item.product.name}
                    </h5>
                    <span className="text-[10px] text-slate-400">
                      Qty: {item.quantity} • Size: {item.selectedSize}
                    </span>
                  </div>
                  <span className="text-xs font-extrabold text-slate-900">
                    ${((item.product.discountPrice ?? item.product.price) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Price breakdown */}
            <div className="space-y-2.5 pt-3 border-t border-slate-100 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-bold text-slate-900">${cart.subtotal.toFixed(2)}</span>
              </div>
              {cart.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Discount ({cart.promoCode})</span>
                  <span>-${cart.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="font-bold text-slate-900">
                  {cart.shippingCost === 0 ? 'FREE' : `$${cart.shippingCost.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Estimated Tax</span>
                <span className="font-bold text-slate-900">${cart.taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-baseline text-base pt-3 border-t border-slate-100">
                <span className="font-black text-slate-900">Grand Total</span>
                <span className="text-2xl font-black text-[#272561]">
                  ${cart.total.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Place Order CTA */}
            <button
              disabled={isSubmitting}
              onClick={handlePlaceOrder}
              className="w-full py-4 px-6 rounded-2xl bg-[#272561] hover:bg-[#3B388D] text-white font-extrabold text-sm md:text-base flex items-center justify-center gap-2 shadow-xl shadow-indigo-950/20 active:scale-98 transition-all disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Processing Order...</span>
              ) : (
                <>
                  <Lock size={16} />
                  <span>Place Order • ${cart.total.toFixed(2)}</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-slate-400">
              By placing your order, you agree to LuxeMart's Privacy Policy & Terms.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
