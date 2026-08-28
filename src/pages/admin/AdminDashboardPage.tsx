import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
  Boxes,
  Plus,
  RefreshCw,
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      setRefreshing(true);
      const res = await api.getAdminStats();
      if (res.success) {
        setStats(res.data);
      }
    } catch (err) {
      console.error('Error fetching admin stats:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await api.updateAdminOrderStatus(orderId, newStatus);
      fetchStats();
    } catch (err) {
      console.error('Error updating order status:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Revenue',
      value: `$${(stats?.totalRevenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      change: '+18.4% vs last mo',
      icon: DollarSign,
      color: 'from-amber-500/20 to-amber-500/5 text-amber-400 border-amber-500/30',
    },
    {
      label: 'Total Orders',
      value: stats?.totalOrders || 0,
      change: `${stats?.completedOrders || 0} completed`,
      icon: ShoppingBag,
      color: 'from-blue-500/20 to-blue-500/5 text-blue-400 border-blue-500/30',
    },
    {
      label: 'Active Customers',
      value: stats?.totalCustomers || 0,
      change: 'Verified buyers',
      icon: Users,
      color: 'from-purple-500/20 to-purple-500/5 text-purple-400 border-purple-500/30',
    },
    {
      label: 'Total Products',
      value: stats?.totalProducts || 0,
      change: `${stats?.lowStockProducts || 0} low in stock`,
      icon: Package,
      color: 'from-emerald-500/20 to-emerald-500/5 text-emerald-400 border-emerald-500/30',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Banner & Fast Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Admin Overview</h1>
          <p className="text-xs text-neutral-400 mt-1">
            Real-time store performance, revenue metrics, and inventory alerts
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchStats}
            disabled={refreshing}
            className="px-3.5 py-2 rounded-xl bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-xs font-medium text-neutral-300 flex items-center gap-2 transition"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
          <Link
            to="/admin/products"
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-amber-500/10 transition"
          >
            <Plus size={15} /> Add Product
          </Link>
        </div>
      </div>

      {/* Primary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              className={`p-5 rounded-2xl bg-gradient-to-br ${card.color} bg-neutral-900/60 border backdrop-blur-sm relative overflow-hidden`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-400 uppercase tracking-wider">
                  {card.label}
                </span>
                <div className="w-9 h-9 rounded-xl bg-neutral-950/60 border border-neutral-800 flex items-center justify-center shrink-0">
                  <Icon size={18} />
                </div>
              </div>
              <div className="text-2xl font-bold text-white tracking-tight mt-3">
                {card.value}
              </div>
              <div className="text-[11px] text-neutral-400 mt-1.5 flex items-center gap-1">
                <TrendingUp size={12} className="text-emerald-400" /> {card.change}
              </div>
            </div>
          );
        })}
      </div>

      {/* Secondary Status Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <Clock size={20} />
          </div>
          <div>
            <div className="text-xs text-neutral-400">Pending Fulfillment</div>
            <div className="text-lg font-bold text-white">{stats?.pendingOrders || 0} Orders</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <div className="text-xs text-neutral-400">Delivered Orders</div>
            <div className="text-lg font-bold text-white">{stats?.completedOrders || 0} Completed</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
            <AlertTriangle size={20} />
          </div>
          <div>
            <div className="text-xs text-neutral-400">Stock Alerts</div>
            <div className="text-lg font-bold text-rose-400">{stats?.lowStockProducts || 0} Low Stock</div>
          </div>
        </div>
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales by Category */}
        <div className="p-6 rounded-3xl bg-neutral-900/80 border border-neutral-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white tracking-wide">Category Distribution</h2>
            <Boxes size={16} className="text-amber-400" />
          </div>
          <div className="space-y-3.5">
            {stats?.categoryBreakdown?.length > 0 ? (
              stats.categoryBreakdown.map((cat: any, i: number) => {
                const totalRev = stats.totalRevenue || 1;
                const percentage = Math.min(100, Math.round((cat.revenue / totalRev) * 100));
                return (
                  <div key={i} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-300 font-medium">{cat.name}</span>
                      <span className="text-amber-400 font-semibold">${cat.revenue.toFixed(2)} ({percentage}%)</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-neutral-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full"
                        style={{ width: `${Math.max(8, percentage)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-neutral-500 py-4 text-center">No category sales recorded yet.</p>
            )}
          </div>
        </div>

        {/* 6-Month Sales Trend Visualizer */}
        <div className="p-6 rounded-3xl bg-neutral-900/80 border border-neutral-800 lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-white tracking-wide">Revenue Trend (2026)</h2>
              <p className="text-[11px] text-neutral-400 mt-0.5">Estimated gross volume trajectory</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              <span className="text-xs text-neutral-300">Gross Sales</span>
            </div>
          </div>

          {/* SVG Bar Chart */}
          <div className="h-44 flex items-end justify-between gap-3 pt-6 px-2">
            {[
              { month: 'Mar', val: 45 },
              { month: 'Apr', val: 62 },
              { month: 'May', val: 78 },
              { month: 'Jun', val: 90 },
              { month: 'Jul', val: 84 },
              { month: 'Aug', val: 110 },
            ].map((bar, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                <div className="text-[10px] text-amber-300 font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                  ${(bar.val * 35).toLocaleString()}
                </div>
                <div
                  className="w-full max-w-[40px] bg-gradient-to-t from-amber-500/40 to-amber-400 rounded-t-lg group-hover:from-amber-400 group-hover:to-amber-300 transition-all cursor-pointer"
                  style={{ height: `${(bar.val / 110) * 100}%` }}
                />
                <span className="text-[11px] text-neutral-400 font-medium">{bar.month}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="p-6 rounded-3xl bg-neutral-900/80 border border-neutral-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide">Recent Orders Fulfillment</h2>
            <p className="text-xs text-neutral-400">Manage incoming orders and update delivery states</p>
          </div>
          <Link
            to="/admin/orders"
            className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1"
          >
            View All Orders <ArrowUpRight size={14} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-300">
            <thead className="text-[11px] uppercase tracking-wider text-neutral-400 border-b border-neutral-800 bg-neutral-950/40">
              <tr>
                <th className="py-3 px-4">Order #</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {stats?.recentOrders?.length > 0 ? (
                stats.recentOrders.map((ord: any) => {
                  const statusColors: Record<string, string> = {
                    Pending: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
                    Confirmed: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
                    Processing: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
                    Shipped: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
                    'Out for Delivery': 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
                    Delivered: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
                    Cancelled: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
                  };

                  return (
                    <tr key={ord.id} className="hover:bg-neutral-800/40 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-white">{ord.orderNumber}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-white">{ord.customerName}</div>
                        <div className="text-[10px] text-neutral-400">{ord.customerEmail}</div>
                      </td>
                      <td className="py-3.5 px-4">{ord.items?.length || 1} item(s)</td>
                      <td className="py-3.5 px-4 font-semibold text-white">${ord.total?.toFixed(2)}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium uppercase ${
                          ord.paymentStatus === 'paid' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                        }`}>
                          {ord.paymentStatus || 'pending'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border ${statusColors[ord.orderStatus] || 'border-neutral-700 text-neutral-300'}`}>
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <select
                          value={ord.orderStatus}
                          onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                          className="bg-neutral-950 border border-neutral-700 rounded-lg px-2 py-1 text-[11px] text-white focus:outline-none focus:border-amber-500"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-neutral-500">
                    No orders placed yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
