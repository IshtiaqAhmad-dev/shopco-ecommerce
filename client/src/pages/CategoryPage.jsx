import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { SlidersHorizontal, X } from 'lucide-react';
import { loadProducts } from '../app/slices/productsSlice';
import { loadCategories } from '../app/slices/categoriesSlice';
import FilterSidebar from '../components/FilterSidebar';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';

const SORT_OPTIONS = [
  { label: 'Newest', value: '-createdAt' },
  { label: 'Price: Low to High', value: 'price' },
  { label: 'Price: High to Low', value: '-price' },
  { label: 'Top Rated', value: '-ratingsAverage' },
];

const CategoryPage = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || '-createdAt';
  const page = Number(searchParams.get('page') || 1);
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  // Color is a swatch on the reference design, but Product.variants[].color
  // isn't exposed as a top-level filter by the backend's ApiFeatures — kept
  // as local UI state only, not sent to the API.
  const [selectedColor, setSelectedColor] = useState('');

  const categories = useSelector((state) => state.categories.items);
  const { items: products, pagination, status, error } = useSelector(
    (state) => state.products.list
  );

  useEffect(() => {
    if (categories.length === 0) dispatch(loadCategories());
  }, [dispatch, categories.length]);

  useEffect(() => {
    dispatch(
      loadProducts({
        category: category || undefined,
        search: search || undefined,
        sort,
        page,
        limit: 12,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
      })
    );
  }, [dispatch, category, search, sort, page, minPrice, maxPrice]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === '' || value == null) next.delete(key);
      else next.set(key, value);
    });
    if (!('page' in updates)) next.delete('page'); // any filter change resets pagination
    setSearchParams(next);
  };

  const activeCategoryName = useMemo(
    () => categories.find((c) => c._id === category)?.name,
    [categories, category]
  );

  return (
    <div className="container py-8">
      <nav className="mb-4 text-sm text-ink/50" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-ink">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{activeCategoryName || 'Shop'}</span>
      </nav>

      <div className="flex flex-col gap-8 lg:flex-row">
        <div className="hidden lg:block">
          <FilterSidebar
            categories={categories}
            selectedCategory={category}
            onCategoryChange={(id) => updateParams({ category: id })}
            priceRange={{ min: minPrice, max: maxPrice }}
            onPriceRangeChange={(range) =>
              updateParams({ minPrice: range.min, maxPrice: range.max })
            }
            selectedColor={selectedColor}
            onColorChange={setSelectedColor}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h1 className="font-display text-2xl font-bold sm:text-3xl">
              {activeCategoryName || (search ? `Results for "${search}"` : 'All Products')}
            </h1>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="flex items-center gap-1.5 rounded-full border border-line px-3 py-2 text-sm lg:hidden"
              >
                <SlidersHorizontal size={15} /> Filters
              </button>
              <select
                value={sort}
                onChange={(e) => updateParams({ sort: e.target.value })}
                className="rounded-full border border-line px-3 py-2 text-sm outline-none"
                aria-label="Sort products"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {status === 'loading' && <ProductGridSkeleton count={12} />}

          {status === 'failed' && (
            <EmptyState
              title="Couldn't load products"
              description={error || 'Make sure the backend server is running.'}
            />
          )}

          {status === 'succeeded' && products.length === 0 && (
            <EmptyState
              title="No products match these filters"
              description="Try clearing a filter or searching for something else."
              action={
                <button
                  type="button"
                  onClick={() => setSearchParams({})}
                  className="mt-2 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-paper"
                >
                  Clear filters
                </button>
              }
            />
          )}

          {status === 'succeeded' && products.length > 0 && (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={(p) => updateParams({ page: String(p) })}
              />
            </>
          )}
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close filters"
            className="absolute inset-0 bg-ink/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-80 max-w-[85vw] overflow-y-auto bg-paper p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Filters</h2>
              <button type="button" onClick={() => setMobileFiltersOpen(false)} aria-label="Close">
                <X size={22} />
              </button>
            </div>
            <FilterSidebar
              categories={categories}
              selectedCategory={category}
              onCategoryChange={(id) => updateParams({ category: id })}
              priceRange={{ min: minPrice, max: maxPrice }}
              onPriceRangeChange={(range) =>
                updateParams({ minPrice: range.min, maxPrice: range.max })
              }
              selectedColor={selectedColor}
              onColorChange={setSelectedColor}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryPage;
