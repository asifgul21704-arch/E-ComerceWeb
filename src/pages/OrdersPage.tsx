import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useAppSelector, useAppDispatch } from '../redux/hooks';
import { addToCart } from '../redux/slices/cartSlice';
import { showToast } from '../redux/slices/uiSlice';
import { EmptyState } from '../components/common/EmptyState';

export const OrdersPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const orders = useAppSelector((state) => state.orders.orders);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOrders = orders.filter((order) => {
    if (filterStatus !== 'all' && order.status.toLowerCase() !== filterStatus.toLowerCase()) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchId = order.orderNumber.toLowerCase().includes(q) || order.id.toLowerCase().includes(q);
      const matchProduct = order.items.some((i) =>
        i.product.name.toLowerCase().includes(q)
      );
      return matchId || matchProduct;
    }
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            <CheckCircle size={13} /> Delivered
          </span>
        );
      case 'shipped':
      case 'out for delivery':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-[#272561]">
            <Truck size={13} /> In Transit
          </span>
        );
      case 'processing':
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
            <Clock size={13} /> Processing
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
            {status}
          </span>
        );
    }
  };

  const handleReorder = (item: any) => {
    dispatch(
      addToCart({
        product: item.product,
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor,
        quantity: 1,
      })
    );
    dispatch(showToast({ message: `Added ${item.product.name} back to cart!`, type: 'success' }));
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Orders History
          </h1>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            Track, return, or reorder your previous purchases
          </p>
        </div>

        {/* Search orders */}
        <div className="relative w-full sm:w-64">
          <input
            type="text"
            placeholder="Search by order ID or item..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-400 shadow-sm"
          />
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {['all', 'processing', 'shipped', 'delivered'].map((st) => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
              filterStatus === st
                ? 'bg-[#272561] text-white shadow-md shadow-indigo-950/20'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80'
            }`}
          >
            {st === 'all' ? 'All Orders' : st}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {filteredOrders.length > 0 ? (
        <div className="space-y-6">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm space-y-6"
            >
              {/* Order Meta Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-extrabold text-base text-slate-900">
                    Order {order.orderNumber}
                  </span>
                  <span className="text-xs text-slate-400">• Placed on {order.date}</span>
                </div>

                <div className="flex items-center gap-3">
                  {getStatusBadge(order.status)}
                  <span className="text-sm font-black text-slate-900">
                    ${order.total.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Items in this order */}
              <div className="divide-y divide-slate-100">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <Link
                        to={`/product/${item.product.id}`}
                        className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-50 flex-shrink-0 border border-slate-100"
                      >
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>

                      <div>
                        <Link
                          to={`/product/${item.product.id}`}
                          className="text-sm font-bold text-slate-900 hover:text-[#272561] transition-colors line-clamp-1"
                        >
                          {item.product.name}
                        </Link>
                        <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                          <span>Size: {item.selectedSize}</span>
                          <span>•</span>
                          <span>Color: {item.selectedColor.name}</span>
                          <span>•</span>
                          <span>Qty: {item.quantity}</span>
                        </div>
                      </div>
                    </div>

                    {/* Item Price and Reorder Button */}
                    <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0">
                      <span className="text-sm font-bold text-slate-900">
                        ${((item.product.discountPrice ?? item.product.price) * item.quantity).toFixed(2)}
                      </span>
                      <button
                        onClick={() => handleReorder(item)}
                        className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1"
                      >
                        <RotateCcw size={13} /> Buy Again
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Footer & Estimated Delivery */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
                <div className="flex items-center gap-2 text-indigo-600 font-semibold">
                  <Truck size={15} />
                  <span>Estimated Delivery: <strong>{order.estimatedDelivery}</strong></span>
                </div>
                <span className="text-slate-400">
                  Paid with {order.paymentMethod.title}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Package}
          title="No Orders Found"
          description="You don't have any orders matching your filter selection."
          actionText="Start Shopping"
          actionLink="/shop"
        />
      )}
    </div>
  );
};
