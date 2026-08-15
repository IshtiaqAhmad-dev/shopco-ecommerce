import { Heart } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { selectIsWishlisted, selectWishlistRequiresAuth, toggleWishlistItem } from '../app/slices/wishlistSlice';

// Drop this into any product card or the product detail page. It's
// self-contained — reads/writes the wishlist slice directly, so callers
// only need to pass the product id.
const WishlistButton = ({ productId, className = '' }) => {
  const dispatch = useDispatch();
  const isWishlisted = useSelector(selectIsWishlisted(productId));
  const requiresAuth = useSelector(selectWishlistRequiresAuth);

  const handleClick = (e) => {
    // Wishlist buttons usually sit inside a product-card <Link> — stop the
    // click from also navigating.
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlistItem(productId));
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      aria-pressed={isWishlisted}
      title={requiresAuth ? 'Log in to save items to your wishlist' : undefined}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-paper/90 text-ink shadow-sm transition hover:bg-paper ${className}`}
    >
      <Heart size={18} className={isWishlisted ? 'fill-accent text-accent' : ''} />
    </button>
  );
};

export default WishlistButton;
