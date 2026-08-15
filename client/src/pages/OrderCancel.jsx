import { Link, useSearchParams } from 'react-router-dom';
import { XCircle } from 'lucide-react';

// Reached via Stripe's cancel_url when the customer backs out of Checkout.
// No order mutation happens here — the order stays exactly as createOrder
// left it (isPaid: false, paymentInfo.status: 'pending'); they can retry
// payment for the same order later.
const OrderCancel = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');

  return (
    <div className="container max-w-xl py-16 text-center">
      <XCircle size={48} className="mx-auto text-ink/40" />
      <h1 className="mt-4 font-display text-2xl font-bold sm:text-3xl">Payment Cancelled</h1>
      <p className="mt-2 text-sm text-ink/60">
        No charge was made. Your order is still saved — you can try paying again anytime.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        {orderId && (
          <Link
            to={`/orders/${orderId}`}
            className="rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-paper hover:bg-ink/90"
          >
            Go to Order
          </Link>
        )}
        <Link
          to="/shop"
          className="rounded-full border border-line px-6 py-3.5 text-sm font-semibold text-ink hover:bg-cloud"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderCancel;
