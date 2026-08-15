import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, Clock } from 'lucide-react';
import { clearCurrentOrder, loadOrderById } from '../app/slices/orderSlice';
import { Spinner } from '../components/Loader';

// Reached via Stripe's success_url (Checkout.jsx / paymentController.js):
// /order/success?session_id={CHECKOUT_SESSION_ID}&orderId=<id>
//
// This page never marks the order paid itself — Section 11.2's rule holds
// here too: only the verified webhook does that. This is just a status
// display that polls the order the webhook is (usually) already updating.
const OrderSuccess = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const dispatch = useDispatch();
  const { item: order, status } = useSelector((state) => state.orders.current);

  useEffect(() => {
    if (orderId) dispatch(loadOrderById(orderId));
    return () => dispatch(clearCurrentOrder());
  }, [orderId, dispatch]);

  if (status === 'loading' || status === 'idle') {
    return <Spinner label="Confirming payment" />;
  }

  if (!order) {
    return (
      <div className="container max-w-xl py-16 text-center">
        <p className="text-ink/60">We couldn&apos;t find that order.</p>
        <Link to="/orders" className="mt-4 inline-block text-sm font-semibold underline">
          Back to your orders
        </Link>
      </div>
    );
  }

  return (
    <div className="container max-w-xl py-16 text-center">
      {order.isPaid ? (
        <>
          <CheckCircle2 size={48} className="mx-auto text-ink" />
          <h1 className="mt-4 font-display text-2xl font-bold sm:text-3xl">Payment Successful</h1>
          <p className="mt-2 text-sm text-ink/60">
            Order <span className="font-semibold text-ink">{order.orderNumber}</span> is confirmed.
          </p>
        </>
      ) : (
        <>
          <Clock size={48} className="mx-auto text-ink/40" />
          <h1 className="mt-4 font-display text-2xl font-bold sm:text-3xl">Confirming Payment</h1>
          <p className="mt-2 text-sm text-ink/60">
            Stripe is finalizing your payment — this updates automatically within a few seconds.
            {/* If running locally, make sure `stripe listen` is running (see setup notes) — 
                without it the webhook never reaches your server and this never flips to paid. */}
          </p>
          <button
            type="button"
            onClick={() => dispatch(loadOrderById(orderId))}
            className="mt-4 rounded-full border border-line px-5 py-2 text-sm font-semibold text-ink hover:bg-cloud"
          >
            Refresh Status
          </button>
        </>
      )}

      <Link
        to={`/orders/${order._id}`}
        className="mt-8 block rounded-full bg-ink py-3.5 text-sm font-semibold text-paper hover:bg-ink/90"
      >
        View Order Details
      </Link>
    </div>
  );
};

export default OrderSuccess;
