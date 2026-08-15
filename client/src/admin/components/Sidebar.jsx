import { NavLink } from 'react-router-dom';

const links = [
  { to: '/admin', label: 'Dashboard', icon: '▦', end: true },
  { to: '/admin/products', label: 'Products', icon: '📦' },
  { to: '/admin/categories', label: 'Categories', icon: '🏷️' },
  { to: '/admin/orders', label: 'Orders', icon: '🧾' },
  { to: '/admin/users', label: 'Users', icon: '👤' },
  { to: '/admin/coupons', label: 'Coupons', icon: '🎟️' },
];

const Sidebar = ({ open, onClose }) => {
  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed z-40 inset-y-0 left-0 w-64 bg-black text-white transform transition-transform duration-200
        lg:translate-x-0 lg:static lg:inset-auto
        ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="h-16 flex items-center gap-2 px-6 border-b border-white/10">
          <div className="w-8 h-8 rounded bg-white text-black flex items-center justify-center font-bold">
            A
          </div>
          <span className="text-lg font-semibold tracking-tight">Admin</span>
        </div>

        <nav className="px-3 py-4 space-y-1">
          <p className="px-3 text-xs uppercase tracking-wider text-white/40 mb-2">
            Menu
          </p>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-white text-black font-medium'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span className="text-base leading-none">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10">
          <NavLink
            to="/"
            className="block text-center text-xs text-white/50 hover:text-white transition-colors"
          >
            ← Back to storefront
          </NavLink>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;