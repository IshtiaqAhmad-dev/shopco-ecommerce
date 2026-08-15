import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchOrder, updateOrderStatus } from '../api/adminApi';

const currency = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n || 0);

const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      const data = await fetchOrder(id);
      setOrder(data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    try {
      setSaving(true);
      setMessage('');
      const updated = await updateOrderStatus(id, newStatus);
      setOrder(updated);
      setMessage('Order status updated. Customer has been notified.');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update status');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-sm text-gray-500">Loading...</div>;
  if (error && !order) return <div className="text-sm text-red-600">{error}</div>;
  if (!order) return null;

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <Link to="/admin/orders" className="text-sm text-gray-500 hover:underline">
            ← Back to orders
          </Link>
          <h2 className="text-xl font-semibold mt-1">Order {order.orderNumber}</h2>
          <p className="text-sm text-gray-500">
            Placed on {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-500">Status:</label>
          <select
            value={order.orderStatus}
            onChange={handleStatusChange}
            disabled={saving}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm capitalize focus:outline-none focus:ring-1 focus:ring-black"
          >
            {statuses.map((s) => (
              <option key={s} value={s} className="capitalize">
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {message && (
        <div className="bg-green-50 text-green-700 text-sm px-4 py-2.5 rounded-lg">{message}</div>
      )}
      {error && (
        <div className="bg-red-50 text-red-700 text-sm px-4 py-2.5 rounded-lg">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-5">
          <h3 className="font-medium mb-4">Items</h3>
          <div className="space-y-4">
            {order.items?.map((item, idx) => (
              <div key={idx} className="flex items-center gap-4 border-b border-gray-50 pb-4 last:border-0 last:pb-0">
                <img
                  src={item.image || 'https://placehold.co/48x48'}
                  alt={item.name}
                  className="w-12 h-12 rounded-lg object-cover bg-gray-100"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-medium">{currency(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-gray-100 space-y-1.5 text-sm">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal</span>
              <span>{currency(order.itemsPrice)}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Shipping</span>
              <span>{currency(order.shippingPrice)}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Tax</span>
              <span>{currency(order.taxPrice)}</span>
            </div>
            <div className="flex justify-between font-semibold text-base pt-1">
              <span>Total</span>
              <span>{currency(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <h3 className="font-medium mb-3">Customer</h3>
            <p className="text-sm font-medium">{order.user?.name}</p>
            <p className="text-sm text-gray-500">{order.user?.email}</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <h3 className="font-medium mb-3">Shipping Address</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              {order.shippingAddress?.street}
              <br />
              {order.shippingAddress?.city}, {order.shippingAddress?.state}{' '}
              {order.shippingAddress?.zip}
              <br />
              {order.shippingAddress?.country}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <h3 className="font-medium mb-3">Payment</h3>
            <p className="text-sm text-gray-600">Method: {order.paymentInfo?.method || '—'}</p>
            <p className="text-sm text-gray-600">
              Status:{' '}
              <span className={order.isPaid ? 'text-green-600' : 'text-gray-400'}>
                {order.isPaid ? 'Paid' : 'Unpaid'}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
