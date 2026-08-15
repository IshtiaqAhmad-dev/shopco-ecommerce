import { useState } from 'react';
import { formatPrice } from '../../utils/format';
import { applyCoupon } from '../../api/couponApi';

const CheckoutSummary = ({
  itemsPrice,
  shippingFee,
  adminFee,
  onSubmit,
  submitting,
  submitLabel = 'Create Order',
  onCouponChange,
}) => {
  const [code, setCode] = useState('');
  const [applying, setApplying] = useState(false);
  const [coupon, setCoupon] = useState(null); // { code, discount }
  const [error, setError] = useState('');

  const subtotal = itemsPrice + shippingFee + adminFee;
  const discount = coupon?.discount || 0;
  const total = Math.max(subtotal - discount, 0);

  const handleApply = async () => {
    if (!code.trim()) return;
    setError('');
    setApplying(true);
    try {
      const result = await applyCoupon(code.trim(), itemsPrice);
      setCoupon(result);
      onCouponChange?.({ code: result.code, discount: result.discount });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid coupon code');
      setCoupon(null);
      onCouponChange?.(null);
    } finally {
      setApplying(false);
    }
  };

  const handleRemove = () => {
    setCoupon(null);
    setCode('');
    setError('');
    onCouponChange?.(null);
  };

  return (
    <div className="rounded-xl2 border border-line p-5">
      <h2 className="font-display text-lg font-bold">Order Summary</h2>

      <div className="mt-4">
        <label htmlFor="promoCode" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink/50">
          Promo Code
        </label>
        {coupon ? (
          <div className="flex items-center justify-between rounded-lg border border-line bg-cloud px-3.5 py-2.5 text-sm">
            <span className="font-medium text-ink">{coupon.code} applied</span>
            <button type="button" onClick={handleRemove} className="text-xs font-medium text-accent underline">
              Remove
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              id="promoCode"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter code"
              className="w-full rounded-lg border border-line px-3.5 py-2.5 text-sm outline-none focus:border-ink"
            />
            <button
              type="button"
              onClick={handleApply}
              disabled={applying || !code.trim()}
              className="shrink-0 rounded-lg border border-line px-4 text-sm font-medium text-ink hover:bg-cloud disabled:opacity-40"
            >
              {applying ? '...' : 'Apply'}
            </button>
          </div>
        )}
        {error && <p className="mt-1.5 text-xs text-accent">{error}</p>}
      </div>

      <div className="mt-5 space-y-3 border-t border-line pt-4 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-ink/60">Subtotal</span>
          <span className="font-medium">{formatPrice(itemsPrice)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-ink/60">Shipping Fee</span>
          <span className="font-medium">{formatPrice(shippingFee)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-ink/60">Admin Fee</span>
          <span className="font-medium">{formatPrice(adminFee)}</span>
        </div>
        {discount > 0 && (
          <div className="flex items-center justify-between text-accent">
            <span>Discount</span>
            <span className="font-medium">-{formatPrice(discount)}</span>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-line pt-3">
          <span className="font-semibold">Total</span>
          <span className="font-display text-lg font-bold">{formatPrice(total)}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onSubmit}
        disabled={submitting}
        className="mt-5 w-full rounded-full bg-ink py-3.5 text-sm font-semibold text-paper hover:bg-ink/90 disabled:opacity-50"
      >
        {submitting ? 'Placing Order…' : submitLabel}
      </button>
    </div>
  );
};

export default CheckoutSummary;