import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { selectCartItems, selectCartSubtotal, loadCart } from '../app/slices/cartSlice';
import { placeOrder, resetCheckoutStatus } from '../app/slices/orderSlice';
import { createCheckoutSession } from '../api/paymentApi';
import CheckoutSteps from '../components/checkout/CheckoutSteps';
import AddressForm from '../components/checkout/AddressForm';
import AddressSummaryCard from '../components/checkout/AddressSummaryCard';
import SelectableCardList from '../components/checkout/SelectableCardList';
import CheckoutSummary from '../components/checkout/CheckoutSummary';
import EmptyState from '../components/EmptyState';
import { formatPrice } from '../utils/format';

const SHIPPING_OPTIONS = [
  { id: 'standard', label: 'Standard Delivery', description: 'Receive in 5-7 days', fee: 10 },
  { id: 'express', label: 'Express Delivery', description: 'Receive in 2-3 days', fee: 20 },
];

const PAYMENT_METHODS = [
  { id: 'cod', label: 'Cash on Delivery', description: 'Pay when your order arrives' },
  { id: 'bank_transfer', label: 'Bank Transfer', description: 'Confirmed manually after payment' },
  { id: 'card', label: 'Credit / Debit Card', description: 'Pay securely via Stripe' },
];

const ADMIN_FEE = 5;

const EMPTY_ADDRESS = { fullName: '', phone: '', street: '', city: '', state: '', zip: '', country: '' };

const isAddressComplete = (a) => a.fullName && a.phone && a.street && a.city && a.country;

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartItems = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const { status: checkoutStatus, error: checkoutError } = useSelector((state) => state.orders.checkout);

  const [step, setStep] = useState(1);
  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [shippingOptionId, setShippingOptionId] = useState(SHIPPING_OPTIONS[0].id);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0].id);
  const [redirectingToStripe, setRedirectingToStripe] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  useEffect(() => {
    dispatch(resetCheckoutStatus());
  }, [dispatch]);

  useEffect(() => {
    if (checkoutStatus === 'succeeded') {
      dispatch(loadCart());
    }
  }, [checkoutStatus, dispatch]);

  if (cartItems.length === 0 && checkoutStatus !== 'succeeded') {
    return (
      <div className="container py-16">
        <EmptyState
          title="Your cart is empty"
          description="Add something to your cart before checking out."
          action={
            <Link to="/shop" className="mt-2 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-paper">
              Continue Shopping
            </Link>
          }
        />
      </div>
    );
  }

  const shippingOption = SHIPPING_OPTIONS.find((o) => o.id === shippingOptionId);
  const paymentOption = PAYMENT_METHODS.find((o) => o.id === paymentMethod);

  const handleSubmit = async () => {
  console.log('Placing order with coupon:', appliedCoupon);
  const result = await dispatch(
    placeOrder({
      shippingAddress: address,
      shippingOptionId,
      paymentMethod,
      couponCode: appliedCoupon?.code,
    })
  );
  
    if (!placeOrder.fulfilled.match(result)) return;

    const order = result.payload;

    if (paymentMethod !== 'card') {
      // setTimeout gives React a chance to finish flushing the
      // placeOrder.fulfilled state update before we navigate — without
      // this, OrderDetail can mount and read stale/empty state and get
      // stuck on its loading spinner until something else re-renders it.
      window.location.href = `/orders/${order._id}`;
      return;
    }

    try {
      setRedirectingToStripe(true);
      const url = await createCheckoutSession(order._id);
      window.location.href = url;
    } catch (err) {
      console.error('Stripe session error:', err.response?.data || err.message);
      alert('Stripe error: ' + JSON.stringify(err.response?.data || err.message));
      setRedirectingToStripe(false);
      setTimeout(() => navigate(`/orders/${order._id}`), 0);
    }
  };

  return (
    <div className="container max-w-3xl py-8">
      <nav className="mb-6 text-sm text-ink/50" aria-label="Breadcrumb">
        <Link to="/cart" className="hover:text-ink">
          Cart
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink">Checkout</span>
      </nav>

      <h1 className="font-display text-2xl font-bold sm:text-3xl">Checkout</h1>

      <CheckoutSteps current={step} />

      {checkoutStatus === 'failed' && (
        <div className="mb-6 rounded-xl2 border border-accent/30 bg-accent/5 p-4 text-sm text-accent">
          {checkoutError === 'Something went wrong. Please try again.' || !checkoutError
            ? "Couldn't place your order. Please try again."
            : checkoutError}
        </div>
      )}

      {step === 1 && (
        <div className="space-y-6">
          <AddressForm value={address} onChange={setAddress} />
          <button
            type="button"
            disabled={!isAddressComplete(address)}
            onClick={() => setStep(2)}
            className="w-full rounded-full bg-ink py-3.5 text-sm font-semibold text-paper hover:bg-ink/90 disabled:opacity-40"
          >
            Continue to Shipping
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-8">
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink/50">Shipping Option</h2>
            <SelectableCardList
              options={SHIPPING_OPTIONS.map((o) => ({ ...o, trailing: formatPrice(o.fee) }))}
              selectedId={shippingOptionId}
              onSelect={setShippingOptionId}
            />
          </div>

          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink/50">Payment Method</h2>
            <SelectableCardList options={PAYMENT_METHODS} selectedId={paymentMethod} onSelect={setPaymentMethod} />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-full border border-line px-6 py-3.5 text-sm font-semibold text-ink hover:bg-cloud"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="flex-1 rounded-full bg-ink py-3.5 text-sm font-semibold text-paper hover:bg-ink/90"
            >
              Review Order
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <AddressSummaryCard address={address} onEdit={() => setStep(1)} />

          <button
            type="button"
            onClick={() => setStep(2)}
            className="flex w-full items-center justify-between rounded-xl2 border border-line p-4 text-left hover:border-ink/30"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Shipping &amp; Payment</p>
              <p className="mt-2 text-sm font-semibold text-ink">
                {shippingOption.label} · {paymentOption.label}
              </p>
            </div>
          </button>

          <CheckoutSummary
            itemsPrice={subtotal}
            shippingFee={shippingOption.fee}
            adminFee={ADMIN_FEE}
            onSubmit={handleSubmit}
            submitting={checkoutStatus === 'submitting' || redirectingToStripe}
            onCouponChange={setAppliedCoupon}
          />
        </div>
      )}
    </div>
  );
};

export default Checkout;