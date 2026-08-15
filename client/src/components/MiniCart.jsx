import { Minus, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { removeFromCart, selectCartSubtotal, updateQty } from '../app/slices/cartSlice';
import { formatPrice } from '../utils/format';

const MiniCart = ({ onClose }) => {
  const items = useSelector((state) => state.cart.items);
  const subtotal = useSelector(selectCartSubtotal);
  const dispatch = useDispatch();

  return (
    <>
      {/* click-away layer */}
      <button
        type="button"
        aria-label="Close cart"
        className="fixed inset-0 z-20 cursor-default"
        onClick={onClose}
      />
      <div className="absolute right-0 top-full z-30 mt-3 w-80 rounded-xl2 border border-line bg-paper p-4 shadow-xl">
        <h3 className="font-display text-base font-semibold">Your Cart</h3>

        {items.length === 0 ? (
          <p className="mt-6 text-center text-sm text-ink/60">Your cart is empty.</p>
        ) : (
          <>
            <ul className="mt-4 max-h-72 space-y-4 overflow-y-auto">
              {items.map((item) => (
                <li key={item.lineId} className="flex gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-14 shrink-0 rounded-lg bg-cloud object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    {item.variant && (item.variant.size || item.variant.color) && (
                      <p className="text-xs text-ink/50">
                        {[item.variant.size, item.variant.color].filter(Boolean).join(' / ')}
                      </p>
                    )}
                    <div className="mt-1.5 flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-full border border-line px-2 py-0.5">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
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
                          <Minus size={12} />
                        </button>
                        <span className="w-4 text-center text-xs">{item.qty}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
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
                          <Plus size={12} />
                        </button>
                      </div>
                      <span className="text-sm font-semibold">{formatPrice(item.price)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() =>
                      dispatch(
                        removeFromCart({
                          lineId: item.lineId,
                          productId: item.productId,
                          variant: item.variant,
                        })
                      )
                    }
                    className="self-start text-ink/40 hover:text-accent"
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
              <span className="text-sm font-medium">Subtotal</span>
              <span className="font-display text-base font-bold">{formatPrice(subtotal)}</span>
            </div>
            <Link
              to="/cart"
              onClick={onClose}
              className="mt-4 block w-full rounded-full bg-ink py-3 text-center text-sm font-semibold text-paper hover:bg-ink/90"
            >
              View Cart
            </Link>
          </>
        )}
      </div>
    </>
  );
};

export default MiniCart;
