import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Minus, Plus, X } from 'lucide-react';
import {
  removeFromCart,
  selectCartItems,
  selectCartMutating,
  selectCartStatus,
  selectCartSubtotal,
  updateQty,
} from '../app/slices/cartSlice';
import EmptyState from '../components/EmptyState';
import { Spinner } from '../components/Loader';
import { formatPrice } from '../utils/format';

// Flat placeholder rate matching the reference design ($15). Real shipping
// logic (by address/weight/carrier) is a Phase 4+ concern — out of scope
// here per the brief ("do not touch checkout").
const DELIVERY_FEE = 15;

const CartPage = () => {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const status = useSelector(selectCartStatus);
  const mutating = useSelector(selectCartMutating);
  const subtotal = useSelector(selectCartSubtotal);

  // "Discount" here is the sale already baked into each item's price
  // (product.discountPrice vs product.price at add-time) — not a coupon.
  // Coupon application (Section 7.7) is a separate, later phase.
  const discount = items.reduce((sum, item) => {
    if (item.originalPrice && item.originalPrice > item.price) {
      return sum + (item.originalPrice - item.price) * item.qty;
    }
    return sum;
  }, 0);

  const total = subtotal + DELIVERY_FEE;

  if (status === 'loading' || status === 'idle') {
    return <Spinner label="Loading cart" />;
  }

  return (
    <div className="container py-8">
      <nav className="mb-6 text-sm text-ink/50" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-ink">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink">Cart</span>
      </nav>

      <h1 className="font-display text-2xl font-bold sm:text-3xl">Your Cart</h1>

      {items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Your cart is empty"
            description="Looks like you haven't added anything yet. Start browsing to find something you like."
            action={
              <Link to="/shop" className="mt-2 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-paper">
                Continue Shopping
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-3 lg:items-start">
          <ul className="space-y-4 rounded-xl2 border border-line p-4 lg:col-span-2 lg:p-6">
            {items.map((item) => (
              <li
                key={item.lineId}
                className="relative flex gap-4 border-b border-line pb-4 last:border-0 last:pb-0"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-24 w-20 shrink-0 rounded-lg bg-cloud object-cover sm:h-28 sm:w-24"
                />

                <div className="min-w-0 flex-1">
                  <h3 className="pr-6 text-sm font-semibold text-ink sm:text-base">{item.name}</h3>
                  {(item.variant?.size || item.variant?.color) && (
                    <p className="mt-1 text-xs text-ink/50 sm:text-sm">
                      {item.variant?.size && <span>Size: {item.variant.size}</span>}
                      {item.variant?.size && item.variant?.color && <span className="mx-1.5">·</span>}
                      {item.variant?.color && <span>Color: {item.variant.color}</span>}
                    </p>
                  )}

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="font-display text-base font-bold sm:text-lg">
                      {formatPrice(item.price)}
                    </span>

                    <div className="flex items-center gap-4 rounded-full border border-line px-3 py-1.5">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={mutating}
                        onClick={() =>
                          dispatch(
                            updateQty({
                              lineId: item.lineId,
                              productId: item.productId,
                              variant: item.variant,
                              qty: item.qty - 1,
                            })
                          )
                        }
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-4 text-center text-sm font-medium">{item.qty}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={mutating || (item.stock != null && item.qty >= item.stock)}
                        onClick={() =>
                          dispatch(
                            updateQty({
                              lineId: item.lineId,
                              productId: item.productId,
                              variant: item.variant,
                              qty: item.qty + 1,
                            })
                          )
                        }
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label={`Remove ${item.name} from cart`}
                  disabled={mutating}
                  onClick={() =>
                    dispatch(
                      removeFromCart({
                        lineId: item.lineId,
                        productId: item.productId,
                        variant: item.variant,
                      })
                    )
                  }
                  className="absolute right-0 top-0 flex h-6 w-6 items-center justify-center rounded-full bg-accent/10 text-accent hover:bg-accent hover:text-paper"
                >
                  <X size={14} />
                </button>
              </li>
            ))}
          </ul>

          <div className="rounded-xl2 border border-line p-5 lg:sticky lg:top-6">
            <h2 className="font-display text-lg font-bold">Order Summary</h2>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ink/60">Subtotal</span>
                <span className="font-medium">{formatPrice(subtotal + discount)}</span>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-ink/60">Discount</span>
                  <span className="font-medium text-accent">-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-ink/60">Delivery Fee</span>
                <span className="font-medium">{formatPrice(DELIVERY_FEE)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-line pt-3">
                <span className="font-semibold">Total</span>
                <span className="font-display text-lg font-bold">{formatPrice(total)}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="mt-5 block w-full rounded-full bg-ink py-3.5 text-center text-sm font-semibold text-paper hover:bg-ink/90"
            >
              Go to Checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
