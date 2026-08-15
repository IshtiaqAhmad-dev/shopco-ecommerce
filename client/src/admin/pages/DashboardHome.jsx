import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import KpiCard from '../components/KpiCard';
import { fetchStats, fetchRecentOrders, fetchLowStockProducts } from '../api/adminApi';

const currency = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n || 0);

const statusStyles = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const DashboardHome = () => {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [statsData, orders, low] = await Promise.all([
          fetchStats(),
          fetchRecentOrders(5),
          fetchLowStockProducts(5),
        ]);
        setStats(statsData);
        setRecentOrders(orders);
        setLowStock(low);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return <div className="text-sm text-gray-500">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="text-sm text-red-600">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Dashboard</h2>
        <p className="text-sm text-gray-500">Overview of your store performance</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Revenue" value={currency(stats.totalRevenue)} icon="💰" />
        <KpiCard label="Total Orders" value={stats.totalOrders} icon="🧾" />
        <KpiCard label="Total Users" value={stats.totalUsers} icon="👤" />
        <KpiCard label="Total Products" value={stats.totalProducts} icon="📦" />
      </div>

      {/* Sales chart */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <div className="mb-4">
          <h3 className="font-medium">Monthly Sales</h3>
          <p className="text-sm text-gray-500">Revenue by month, current year</p>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.monthlySales}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(value) => currency(value)} />
              <Bar dataKey="revenue" fill="#111111" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent orders */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium">Recent Orders</h3>
            <Link to="/admin/orders" className="text-sm underline">
              See all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-100">
                  <th className="py-2 pr-4 font-normal">Order #</th>
                  <th className="py-2 pr-4 font-normal">Customer</th>
                  <th className="py-2 pr-4 font-normal">Amount</th>
                  <th className="py-2 pr-4 font-normal">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-4 text-gray-400">
                      No orders yet.
                    </td>
                  </tr>
                )}
                {recentOrders.map((order) => (
                  <tr key={order._id} className="border-b border-gray-50 last:border-0">
                    <td className="py-3 pr-4 font-medium">
                      <Link to={`/admin/orders/${order._id}`} className="hover:underline">
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-gray-600">{order.user?.name || 'Guest'}</td>
                    <td className="py-3 pr-4">{currency(order.totalAmount)}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                          statusStyles[order.orderStatus] || 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low stock alerts */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <h3 className="font-medium mb-4">Low Stock Alerts</h3>
          <div className="space-y-3">
            {lowStock.length === 0 && (
              <p className="text-sm text-gray-400">All products are well stocked.</p>
            )}
            {lowStock.map((p) => (
              <Link
                key={p._id}
                to={`/admin/products/${p._id}/edit`}
                className="flex items-center justify-between text-sm hover:bg-gray-50 -mx-2 px-2 py-1.5 rounded-lg"
              >
                <span className="truncate pr-2">{p.name}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    p.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {p.stock} left
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
