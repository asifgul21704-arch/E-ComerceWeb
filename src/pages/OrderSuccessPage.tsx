import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle,
  Package,
  Truck,
  ArrowRight,
  ShoppingBag,
  Download,
  Share2,
} from 'lucide-react';
import { useAppSelector } from '../redux/hooks';

export const OrderSuccessPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const orders = useAppSelector((state) => state.orders.orders);
  const currentOrder =
    orders.find((o) => o.id === orderId || o.orderNumber === orderId) || orders[0];

  return (
    <div className="max-w-3xl mx-auto py-8 sm:py-12 space-y-8">
      {/* Confirmation Badge Card */}
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-100 shadow-xl text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle size={44} className="animate-bounce" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-black uppercase tracking-widest text-[#272561] bg-indigo-50 px-3 py-1 rounded-full">
            Payment Confirmed
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Thank You For Your Order!
          </h1>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            We received your purchase and sent a confirmation receipt to your email address.
          </p>
        </div>

        {/* Order Details Mini Banner */}
        {currentOrder && (
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 flex flex-wrap items-center justify-between gap-4 text-left">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Order Number
              </span>
              <span className="text-sm sm:text-base font-extrabold text-slate-900">
                {currentOrder.orderNumber}
              </span>
            </div>

            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Estimated Delivery
              </span>
              <span className="text-sm sm:text-base font-extrabold text-[#272561]">
                {currentOrder.estimatedDelivery}
              </span>
            </div>

            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Amount
              </span>
              <span className="text-sm sm:text-base font-extrabold text-slate-900">
                ${currentOrder.total.toFixed(2)}
              </span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Link
            to="/orders"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#272561] hover:bg-[#3B388D] text-white font-extrabold text-xs tracking-wider uppercase shadow-xl shadow-indigo-950/20 active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            <Package size={16} />
            <span>Track In My Orders</span>
          </Link>

          <Link
            to="/shop"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2"
          >
            <ShoppingBag size={16} />
            <span>Continue Shopping</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
