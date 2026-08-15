import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import EmptyState from './EmptyState';

const CategoryTiles = () => {
  const { items, status } = useSelector((state) => state.categories);

  if (status === 'loading') {
    return (
      <section className="container py-12">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-square animate-pulse rounded-xl2 bg-cloud" />
          ))}
        </div>
      </section>
    );
  }

  if (status === 'succeeded' && items.length === 0) return null;

  return (
    <section className="container py-12">
      <h2 className="mb-6 font-display text-2xl font-bold sm:text-3xl">Browse by Category</h2>
      {status === 'failed' ? (
        <EmptyState title="Couldn't load categories" />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {items.slice(0, 8).map((c) => (
            <Link
              key={c._id}
              to={`/shop?category=${c._id}`}
              className="group relative flex aspect-square items-end overflow-hidden rounded-xl2 bg-cloud p-4"
            >
              <img
                src={
                  c.image ||
                  `https://placehold.co/400x400/f2f0f1/0d0d0d?text=${encodeURIComponent(c.name)}`
                }
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="relative rounded-full bg-paper/90 px-3 py-1.5 text-sm font-semibold">
                {c.name}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
};

export default CategoryTiles;
