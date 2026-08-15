import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Search, ShoppingCart, CircleUserRound, Menu, X, ChevronDown } from 'lucide-react';
import { selectCartCount } from '../app/slices/cartSlice';
import { closeMobileNav, toggleMobileNav } from '../app/slices/uiSlice';
import MiniCart from './MiniCart';

const NAV_LINKS = [
  { label: 'On Sale', to: '/shop?onSale=true' },
  { label: 'New Arrivals', to: '/shop?sort=-createdAt' },
];

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartCount = useSelector(selectCartCount);
  const categories = useSelector((state) => state.categories.items);
  const mobileNavOpen = useSelector((state) => state.ui.mobileNavOpen);

  const [shopOpen, setShopOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [search, setSearch] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(search.trim() ? `/shop?search=${encodeURIComponent(search.trim())}` : '/shop');
    dispatch(closeMobileNav());
  };

  return (
    <header className="border-b border-line bg-paper">
      <div className="container flex h-20 items-center gap-6">
        <button
          type="button"
          className="lg:hidden"
          aria-label="Toggle menu"
          onClick={() => dispatch(toggleMobileNav())}
        >
          {mobileNavOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <Link to="/" className="font-display text-2xl font-black tracking-tight text-ink">
          SHOP.CO
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          <div
            className="relative"
            onMouseEnter={() => setShopOpen(true)}
            onMouseLeave={() => setShopOpen(false)}
          >
            <button
              type="button"
              className="flex items-center gap-1 text-sm font-medium text-ink hover:text-ink/70"
              aria-expanded={shopOpen}
            >
              Shop <ChevronDown size={16} />
            </button>
            {shopOpen && categories.length > 0 && (
              <div className="absolute left-0 top-full z-20 w-56 rounded-xl2 border border-line bg-paper p-2 shadow-lg">
                {categories.map((c) => (
                  <Link
                    key={c._id}
                    to={`/shop?category=${c._id}`}
                    className="block rounded-lg px-3 py-2 text-sm text-ink hover:bg-cloud"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="text-sm font-medium text-ink hover:text-ink/70"
            >
              {link.label}
            </Link>
          ))}
          <Link to="/shop" className="text-sm font-medium text-ink hover:text-ink/70">
            Brands
          </Link>
        </nav>

        <form onSubmit={handleSearch} className="ml-auto hidden flex-1 max-w-md md:block">
          <div className="flex items-center gap-2 rounded-full bg-cloud px-4 py-2.5">
            <Search size={18} className="shrink-0 text-ink/50" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for products..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-ink/40"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-4 md:ml-0">
          <button
            type="button"
            className="md:hidden"
            aria-label="Search"
            onClick={() => navigate('/shop')}
          >
            <Search size={22} />
          </button>
          <div className="relative">
            <button
              type="button"
              className="relative"
              aria-label={`Cart, ${cartCount} items`}
              aria-expanded={cartOpen}
              onClick={() => setCartOpen((v) => !v)}
            >
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-ink text-[10px] font-semibold text-paper">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </button>
            {cartOpen && <MiniCart onClose={() => setCartOpen(false)} />}
          </div>
          <Link to="/login" aria-label="Account">
            <CircleUserRound size={22} />
          </Link>
        </div>
      </div>

      {mobileNavOpen && (
        <div className="border-t border-line px-4 py-4 lg:hidden">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="flex items-center gap-2 rounded-full bg-cloud px-4 py-2.5">
              <Search size={18} className="text-ink/50" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for products..."
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </form>
          <nav className="flex flex-col gap-1">
            <Link
              to="/shop"
              onClick={() => dispatch(closeMobileNav())}
              className="rounded-lg px-2 py-2.5 text-sm font-medium hover:bg-cloud"
            >
              Shop
            </Link>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => dispatch(closeMobileNav())}
                className="rounded-lg px-2 py-2.5 text-sm font-medium hover:bg-cloud"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;