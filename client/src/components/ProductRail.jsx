import { useEffect, useState } from 'react';
import { fetchProducts } from '../api/productApi';
import ProductCard from './ProductCard';
import { ProductGridSkeleton } from './Loader';
import EmptyState from './EmptyState';

// Home page rails (New Arrivals, Top Selling) each show a fixed, independent
// slice of the catalog. Keeping their fetch local instead of in the shared
// `products` Redux slice avoids two rails on the same page fighting over one
// "list.items" value — the shared slice is reserved for the category page's
// filterable, paginated list, which is genuinely shared UI state.
const ProductRail = ({ title, params, viewAllHref }) => {
  const [state, setState] = useState({ status: 'loading', products: [] });

  useEffect(() => {
    let active = true;
    setState({ status: 'loading', products: [] });
    fetchProducts(params)
      .then(({ products }) => {
        if (active) setState({ status: 'succeeded', products });
      })
      .catch(() => {
        if (active) setState({ status: 'failed', products: [] });
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(params)]);

  return (
    <section className="container py-12">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">{title}</h2>
        {viewAllHref && (
          <a href={viewAllHref} className="text-sm font-medium underline underline-offset-2">
            View all
          </a>
        )}
      </div>

      {state.status === 'loading' && <ProductGridSkeleton count={4} />}

      {state.status === 'failed' && (
        <EmptyState
          title="Couldn't load products"
          description="Make sure the backend server is running and VITE_API_URL is set correctly."
        />
      )}

      {state.status === 'succeeded' && state.products.length === 0 && (
        <EmptyState
          title="No products yet"
          description="Once products are added in the admin dashboard, they'll show up here."
        />
      )}

      {state.status === 'succeeded' && state.products.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {state.products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
};

export default ProductRail;
