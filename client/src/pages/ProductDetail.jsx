import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Minus, Plus } from 'lucide-react';
import { clearCurrentProduct, loadProductById } from '../app/slices/productsSlice';
import { addToCart } from '../app/slices/cartSlice';
import StarRating from '../components/StarRating';
import WishlistButton from '../components/WishlistButton';
import { Spinner } from '../components/Loader';
import EmptyState from '../components/EmptyState';
import ProductRail from '../components/ProductRail';
import ReviewsSection from '../components/ReviewsSection';
import { formatPrice, getPricing, productImageUrl } from '../utils/format';

const TABS = ['Product Details', 'Rating & Reviews', 'FAQs'];

const ProductDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { item: product, status, error } = useSelector((state) => state.products.current);

  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState(TABS[0]);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    dispatch(loadProductById(id));
    setActiveImage(0);
    setSize('');
    setColor('');
    setQty(1);
    setAdded(false);
    return () => dispatch(clearCurrentProduct());
  }, [dispatch, id]);

  const sizes = useMemo(
    () => [...new Set((product?.variants || []).map((v) => v.size).filter(Boolean))],
    [product]
  );
  const colors = useMemo(
    () => [...new Set((product?.variants || []).map((v) => v.color).filter(Boolean))],
    [product]
  );

  if (status === 'loading' || status === 'idle') return <Spinner label="Loading product" />;

  if (status === 'failed' || !product) {
    return (
      <div className="container py-16">
        <EmptyState
          title="Product not found"
          description={error || "This product doesn't exist or may have been removed."}
          action={
            <Link to="/shop" className="mt-2 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-paper">
              Back to shop
            </Link>
          }
        />
      </div>
    );
  }

  const { hasDiscount, displayPrice, originalPrice, percentOff } = getPricing(product);
  const images = product.images?.length ? product.images : [{ url: productImageUrl(product) }];

  const handleAddToCart = () => {
    dispatch(
      addToCart({
        productId: product._id,
        name: product.name,
        image: productImageUrl(product),
        price: displayPrice,
        variant: sizes.length || colors.length ? { size, color } : {},
        qty,
      })
    );
    setAdded(true);
  };

  return (
    <div className="container py-8">
      <nav className="mb-6 text-sm text-ink/50" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-ink">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link to="/shop" className="hover:text-ink">
          Shop
        </Link>
        {product.category?.name && (
          <>
            <span className="mx-2">/</span>
            <Link to={`/shop?category=${product.category._id}`} className="hover:text-ink">
              {product.category.name}
            </Link>
          </>
        )}
        <span className="mx-2">/</span>
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="aspect-square w-full overflow-hidden rounded-xl2 bg-cloud">
            <img
              src={images[activeImage]?.url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {images.map((img, i) => (
                <button
                  key={img.publicId || i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`h-20 w-20 overflow-hidden rounded-lg border-2 ${
                    i === activeImage ? 'border-ink' : 'border-transparent'
                  }`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-start justify-between gap-3">
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{product.name}</h1>
            <WishlistButton productId={product._id} className="shrink-0 border border-line" />
          </div>
          <div className="mt-2">
            <StarRating value={product.ratingsAverage || 0} count={product.numReviews} />
          </div>

          <div className="mt-4 flex items-center gap-3">
            <span className="font-display text-3xl font-bold">{formatPrice(displayPrice)}</span>
            {hasDiscount && (
              <>
                <span className="text-lg text-ink/40 line-through">
                  {formatPrice(originalPrice)}
                </span>
                <span className="rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                  -{percentOff}%
                </span>
              </>
            )}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-ink/70">{product.description}</p>

          {colors.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-sm font-medium">Color</p>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`rounded-full border px-4 py-2 text-sm ${
                      color === c ? 'border-ink bg-ink text-paper' : 'border-line text-ink'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {sizes.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-sm font-medium">Size</p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`rounded-full border px-4 py-2 text-sm ${
                      size === s ? 'border-ink bg-ink text-paper' : 'border-line text-ink'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center gap-3">
            <div className="flex items-center gap-4 rounded-full border border-line px-4 py-3.5">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                <Minus size={16} />
              </button>
              <span className="w-4 text-center text-sm font-medium">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
              >
                <Plus size={16} />
              </button>
            </div>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="flex-1 rounded-full bg-ink py-3.5 text-sm font-semibold text-paper hover:bg-ink/90 disabled:opacity-40"
            >
              {product.stock === 0 ? 'Out of stock' : added ? 'Added ✓' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-14">
        <div className="flex gap-6 border-b border-line" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={`border-b-2 pb-3 text-sm font-medium ${
                activeTab === tab ? 'border-ink text-ink' : 'border-transparent text-ink/50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="py-6 text-sm leading-relaxed text-ink/70" role="tabpanel">
          {activeTab === 'Product Details' && (
            <p>
              {product.description}
              {product.brand && ` Brand: ${product.brand}.`}
            </p>
          )}
          {activeTab === 'Rating & Reviews' && <ReviewsSection productId={product._id} />}
          {activeTab === 'FAQs' && (
            <p>
              Standard delivery takes 3–5 business days. Free returns are accepted within
              30 days of delivery for unworn items in original packaging.
            </p>
          )}
        </div>
      </div>

      {product.category?._id && (
        <ProductRail
          title="You might also like"
          params={{ category: product.category._id, limit: 4 }}
        />
      )}
    </div>
  );
};

export default ProductDetail;