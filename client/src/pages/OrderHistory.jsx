import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loadMyOrders } from '../app/slices/orderSlice';
import EmptyState from '../components/EmptyState';
import { Spinner } from '../components/Loader';
import { formatPrice } from '../utils/format';

const STATUS_STYLES = {
  pending: 'bg-cloud text-ink/70',
  processing: 'bg-blue-50 text-blue-700',
  shipped: 'bg-amber-50 text-amber-700',
  delivered: 'bg-green-50 text-green-700',
  cancelled: 'bg-accent/10 text-accent',
};

const OrderHistory = () => {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector((state) => state.orders.list);

  useEffect(() => {
    dispatch(loadMyOrders());
  }, [dispatch]);

  return (
    <div className="container max-w-3xl py-8">
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Your Orders</h1>

      {status === 'loading' && <Spinner label="Loading orders" />}

      {status === 'failed' && (
        <div className="mt-6 rounded-xl2 border border-accent/30 bg-accent/5 p-4 text-sm text-accent">
          {error === 'Request failed with status code 401' || error?.includes('401')
            ? 'Please log in to view your orders.'
            : error || 'Could not load your orders.'}
        </div>
      )}

      {status === 'succeeded' && items.length === 0 && (
        <div className="mt-8">
          <EmptyState
            title="No orders yet"
            description="Orders you place will show up here."
            action={
              <Link to="/shop" className="mt-2 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-paper">
                Start Shopping
              </Link>
            }
          />
        </div>
      )}

      {status === 'succeeded' && items.length > 0 && (
        <ul className="mt-6 space-y-4">
          {items.map((order) => (
            <li key={order._id}>
              <Link
                to={`/orders/${order._id}`}
                className="flex items-center justify-between gap-4 rounded-xl2 border border-line p-4 hover:border-ink/30"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">{order.orderNumber}</p>
                  <p className="mt-1 text-xs text-ink/50">
                    {new Date(order.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                    {' · '}
                    {order.items.length} item{order.items.length > 1 ? 's' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-display text-sm font-bold sm:text-base">
                    {formatPrice(order.totalAmount)}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      STATUS_STYLES[order.orderStatus] || STATUS_STYLES.pending
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default OrderHistory;
