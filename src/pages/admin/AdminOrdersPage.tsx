import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import {
  ShoppingBag,
  Search,
  CheckCircle2,
  Clock,
  Truck,
  PackageCheck,
  AlertCircle,
  Eye,
  X,
  Send,
  MapPin,
  Phone,
  Mail,
  User,
  CreditCard,
} from 'lucide-react';

export const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Status update modal state
  const [newStatus, setNewStatus] = useState('Confirmed');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [statusNote, setStatusNote] = useState('');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminOrders();
      if (res.success) {
        setOrders(res.data);
      }
    } catch (err) {
      console.error('Error fetching admin orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleOpenStatusModal = (order: any) => {
    setSelectedOrder(order);
    setNewStatus(order.orderStatus || 'Processing');
    setTrackingNumber(order.trackingNumber || `LX-${Math.floor(100000 + Math.random() * 900000)}`);
    setStatusNote('');
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setUpdatingId(selectedOrder.id);

    try {
      const res = await api.updateAdminOrderStatus(
        selectedOrder.id,
        newStatus,
        statusNote || undefined,
        trackingNumber || undefined
      );

      if (res.success) {
        showToast(`Order ${selectedOrder.orderNumber} updated to ${newStatus}`);
        setSelectedOrder(null);
        fetchOrders();
      }
    } catch (err) {
      console.error('Error updating order:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const statuses = ['All', 'Pending', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];

  const filtered = orders.filter((o) => {
    const matchesSearch =
      o.orderNumber?.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName?.toLowerCase().includes(search.toLowerCase()) ||
      o.customerEmail?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || o.orderStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Confirmed':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'Processing':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'Shipped':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      case 'Out for Delivery':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
      case 'Delivered':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'Cancelled':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      default:
        return 'bg-neutral-800 text-neutral-400 border-neutral-700';
    }
  };

  return (
    <div className="space-y-6">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 bg-emerald-500 text-neutral-950 font-bold rounded-2xl shadow-xl flex items-center gap-2 text-xs">
          <CheckCircle2 size={16} /> {toastMsg}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Order Fulfillment Center</h1>
          <p className="text-xs text-neutral-400 mt-1">
            Track customer orders, manage shipping timelines, and assign delivery tracking numbers
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" size={16} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, customer name, email..."
            className="w-full pl-10 pr-4 py-2.5 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {statuses.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition ${
                statusFilter === st
                  ? 'bg-amber-500 text-neutral-950 font-bold'
                  : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-300">
            <thead className="text-[11px] uppercase tracking-wider text-neutral-400 border-b border-neutral-800 bg-neutral-950/60">
              <tr>
                <th className="py-3.5 px-4">Order ID & Date</th>
                <th className="py-3.5 px-4">Customer Info</th>
                <th className="py-3.5 px-4">Items</th>
                <th className="py-3.5 px-4">Total Amount</th>
                <th className="py-3.5 px-4">Payment</th>
                <th className="py-3.5 px-4">Current Status</th>
                <th className="py-3.5 px-4 text-right">Fulfillment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-500">
                    <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Loading orders...
                  </td>
                </tr>
              ) : filtered.length > 0 ? (
                filtered.map((ord) => (
                  <tr key={ord.id} className="hover:bg-neutral-800/40 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-white text-xs">{ord.orderNumber}</div>
                      <div className="text-[10px] text-neutral-500 mt-0.5">
                        {new Date(ord.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-white">{ord.customerName}</div>
                      <div className="text-[10px] text-neutral-400">{ord.customerEmail}</div>
                      <div className="text-[10px] text-neutral-500">{ord.customerPhone}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-neutral-300 font-medium">{ord.items?.length || 1} product(s)</div>
                      <div className="text-[10px] text-neutral-500 line-clamp-1 max-w-[160px]">
                        {ord.items?.[0]?.product?.name || 'Luxury Fashion Item'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white">${ord.total?.toFixed(2)}</div>
                      {ord.discountAmount > 0 && (
                        <div className="text-[10px] text-emerald-400">Coupon applied</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                          ord.paymentStatus === 'paid'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-amber-500/10 text-amber-400'
                        }`}
                      >
                        {ord.paymentStatus || 'Pending'}
                      </span>
                      <div className="text-[10px] text-neutral-500 mt-0.5 capitalize">
                        {ord.paymentMethod?.type || 'Online Card'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-lg text-[10px] font-semibold border ${getStatusBadgeClass(
                          ord.orderStatus
                        )}`}
                      >
                        {ord.orderStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleOpenStatusModal(ord)}
                        className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-400 text-xs font-semibold inline-flex items-center gap-1.5 transition"
                      >
                        <Eye size={13} /> Update Status
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-500">
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details & Status Update Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <ShoppingBag className="text-amber-400" size={20} />
                  Order #{selectedOrder.orderNumber}
                </h2>
                <div className="text-xs text-neutral-400 mt-0.5">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString()}
                </div>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg bg-neutral-800"
              >
                <X size={18} />
              </button>
            </div>

            {/* Customer & Shipping Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-neutral-950/80 border border-neutral-800 text-xs">
              <div className="space-y-1.5">
                <div className="text-[10px] uppercase font-bold text-neutral-300">Customer Details</div>
                <div className="font-semibold text-white flex items-center gap-1.5">
                  <User size={13} className="text-amber-400" /> {selectedOrder.customerName}
                </div>
                <div className="text-neutral-400 flex items-center gap-1.5">
                  <Mail size={13} /> {selectedOrder.customerEmail}
                </div>
                <div className="text-neutral-400 flex items-center gap-1.5">
                  <Phone size={13} /> {selectedOrder.customerPhone || 'N/A'}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] uppercase font-bold text-neutral-300">Delivery Address</div>
                <div className="text-neutral-300 flex items-start gap-1.5">
                  <MapPin size={13} className="text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    {selectedOrder.shippingAddress?.street || selectedOrder.shippingAddress?.addressLine || '120 Broadway Suite 45'},{' '}
                    {selectedOrder.shippingAddress?.city || 'New York'}, {selectedOrder.shippingAddress?.country || 'USA'}
                  </span>
                </div>
              </div>
            </div>

            {/* Ordered Items List */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-300 mb-2">
                Order Items ({selectedOrder.items?.length || 0})
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {selectedOrder.items?.map((item: any, i: number) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-950/50 border border-neutral-800 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.product?.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=80&q=80'}
                        alt=""
                        className="w-10 h-10 rounded-lg object-cover bg-neutral-800 shrink-0"
                      />
                      <div>
                        <div className="font-semibold text-white">{item.product?.name || 'Product'}</div>
                        <div className="text-[10px] text-neutral-400">
                          Qty: {item.quantity} | Size: {item.selectedSize || 'Standard'} | Color: {item.selectedColor?.name || 'Original'}
                        </div>
                      </div>
                    </div>
                    <div className="font-bold text-amber-400">
                      ${((item.product?.salePrice ?? item.product?.price ?? 100) * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Status Update Form */}
            <form onSubmit={handleSaveStatus} className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">Update Order State</h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Order Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">Courier Tracking Code</label>
                  <input
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="e.g. FEDEX-8923472"
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">Status Note (Optional)</label>
                <input
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="e.g. Package dispatched via express air courier"
                  className="w-full px-3 py-2 bg-neutral-900 border border-neutral-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-neutral-300"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={Boolean(updatingId)}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs uppercase tracking-wider shadow-md shadow-amber-500/10 transition"
                >
                  {updatingId ? 'Saving...' : 'Update & Notify Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
