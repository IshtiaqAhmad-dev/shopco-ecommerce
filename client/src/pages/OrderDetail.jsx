import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2 } from 'lucide-react';
import { clearCurrentOrder, loadOrderById } from '../app/slices/orderSlice';
import { Spinner } from '../components/Loader';
import { formatPrice } from '../utils/format';

const PAYMENT_METHOD_LABELS = {
  cod: 'Cash on Delivery',
  bank_transfer: 'Bank Transfer',
  card: 'Credit / Debit Card',
};

const OrderDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { item: order, status, error } = useSelector((state) => state.orders.current);
  const justPlaced = useSelector((state) => state.orders.checkout.status === 'succeeded');

  useEffect(() => {
    // If we just landed here straight from checkout, the order is already
    // in state (see placeOrder.fulfilled in orderSlice.js) — no refetch needed.
    if (!order || order._id !== id) {
      dispatch(loadOrderById(id));
    }
    return () => dispatch(clearCurrentOrder());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (status === 'loading' || status === 'idle') {
    return <Spinner label="Loading order" />;
  }

  if (status === 'failed' || !order) {
    return (
      <div className="container max-w-2xl py-16 text-center">
        <p className="text-ink/60">{error || 'Order not found.'}</p>
        <Link to="/orders" className="mt-4 inline-block text-sm font-semibold underline">
          Back to your orders
        </Link>
      </div>
    );
  }

  return (
    <div className="container max-w-2xl py-8">
      {justPlaced && (
        <div className="mb-6 flex items-center gap-3 rounded-xl2 border border-green-200 bg-green-50 p-4 text-green-800">
          <CheckCircle2 size={20} className="shrink-0" />
          <p className="text-sm font-medium">Order placed successfully!</p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-bold sm:text-2xl">{order.orderNumber}</h1>
          <p className="mt-1 text-sm text-ink/50">
            Placed {new Date(order.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
          </p>
        </div>
        <span className="rounded-full bg-cloud px-3 py-1 text-xs font-semibold capitalize text-ink/70">
          {order.orderStatus}
        </span>
      </div>

      <ul className="mt-6 space-y-4 rounded-xl2 border border-line p-4">
        {order.items.map((item, i) => (
          <li key={`${item.product}-${i}`} className="flex gap-4">
            <img src={item.image} alt={item.name} className="h-16 w-14 rounded-lg bg-cloud object-cover" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-ink">{item.name}</p>
              {(item.variant?.size || item.variant?.color) && (
                <p className="mt-0.5 text-xs text-ink/50">
                  {[item.variant?.size, item.variant?.color].filter(Boolean).join(' · ')}
                </p>
              )}
              <p className="mt-1 text-xs text-ink/50">Qty {item.quantity}</p>
            </div>
            <span className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl2 border border-line p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Delivery Address</p>
          <p className="mt-2 text-sm font-semibold text-ink">
            {order.shippingAddress.fullName} <span className="font-normal text-ink/60">({order.shippingAddress.phone})</span>
          </p>
          <p className="mt-1 text-sm text-ink/70">
            {[order.shippingAddress.street, order.shippingAddress.city, order.shippingAddress.state, order.shippingAddress.zip, order.shippingAddress.country]
              .filter(Boolean)
              .join(', ')}
          </p>
        </div>

        <div className="rounded-xl2 border border-line p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Shipping &amp; Payment</p>
          <p className="mt-2 text-sm text-ink">{order.shippingOption.label}</p>
          <p className="mt-1 text-sm text-ink">
            {PAYMENT_METHOD_LABELS[order.paymentInfo.method] || order.paymentInfo.method}
            {' · '}
            <span className="capitalize text-ink/60">{order.paymentInfo.status}</span>
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-3 rounded-xl2 border border-line p-5 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-ink/60">Subtotal</span>
          <span className="font-medium">{formatPrice(order.itemsPrice)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-ink/60">Shipping Fee</span>
          <span className="font-medium">{formatPrice(order.shippingPrice)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-ink/60">Admin Fee</span>
          <span className="font-medium">{formatPrice(order.adminFee)}</span>
        </div>
        {order.discount > 0 && (
          <div className="flex items-center justify-between">
            <span className="text-ink/60">Discount</span>
            <span className="font-medium text-accent">-{formatPrice(order.discount)}</span>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-line pt-3">
          <span className="font-semibold">Total</span>
          <span className="font-display text-lg font-bold">{formatPrice(order.totalAmount)}</span>
        </div>
      </div>

      <Link to="/orders" className="mt-6 inline-block text-sm font-semibold underline">
        Back to your orders
      </Link>
    </div>
  );
};

export default OrderDetail;
