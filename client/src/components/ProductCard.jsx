import { Link } from 'react-router-dom';
import StarRating from './StarRating';
import WishlistButton from './WishlistButton';
import { formatPrice, getPricing, productImageUrl } from '../utils/format';

const ProductCard = ({ product }) => {
  const { hasDiscount, displayPrice, originalPrice, percentOff } = getPricing(product);

  return (
    <Link
      to={`/product/${product.slug || product._id}`}
      className="group block"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl2 bg-cloud">
        <img
          src={productImageUrl(product)}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {hasDiscount && (
          <span className="absolute right-3 top-3 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-paper">
            -{percentOff}%
          </span>
        )}
        <WishlistButton productId={product._id} className="absolute bottom-3 right-3" />
      </div>

      <div className="mt-3 space-y-1">
        <h3 className="truncate font-display text-base font-semibold text-ink">
          {product.name}
        </h3>
        {typeof product.ratingsAverage === 'number' && (
          <StarRating value={product.ratingsAverage} count={product.numReviews} size={14} />
        )}
        <div className="flex items-center gap-2 pt-0.5">
          <span className="font-display text-lg font-bold text-ink">
            {formatPrice(displayPrice)}
          </span>
          {hasDiscount && (
            <span className="text-sm text-ink/40 line-through">
              {formatPrice(originalPrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
