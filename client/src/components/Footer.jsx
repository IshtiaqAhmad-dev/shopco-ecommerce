import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Github } from 'lucide-react';

const COLUMNS = [
  {
    title: 'Company',
    links: [
      { label: 'About', soon: true },
      { label: 'Features', soon: true },
      { label: 'Works', soon: true },
      { label: 'Career', soon: true },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Customer Support', soon: true },
      { label: 'Delivery Details', soon: true },
      { label: 'Terms & Conditions', soon: true },
      { label: 'Privacy Policy', soon: true },
    ],
  },
  {
    title: 'FAQ',
    links: [
      { label: 'Account', to: '/login' },
      { label: 'Manage Deliveries', to: '/orders' },
      { label: 'Orders', to: '/orders' },
      { label: 'Payments', soon: true },
    ],
  },
];

const Footer = () => {
  return (
    <footer className="border-t border-line bg-cloud">
      <div className="container grid grid-cols-2 gap-10 py-14 lg:grid-cols-5">
        <div className="col-span-2">
          <Link to="/" className="font-display text-2xl font-black">
            SHOP.CO
          </Link>
          <p className="mt-4 max-w-xs text-sm text-ink/60">
            We know how large objects will act, but things on a small scale don't act that
            way — find clothing that matches your style, sized right.
          </p>
          <div className="mt-5 flex gap-3">
            <a href="#" aria-label="Twitter" className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/20 text-ink hover:bg-ink hover:text-paper">
              <Twitter size={15} />
            </a>
            <a href="#" aria-label="Facebook" className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/20 text-ink hover:bg-ink hover:text-paper">
              <Facebook size={15} />
            </a>
            <a href="#" aria-label="Instagram" className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/20 text-ink hover:bg-ink hover:text-paper">
              <Instagram size={15} />
            </a>
            <a href="#" aria-label="Github" className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/20 text-ink hover:bg-ink hover:text-paper">
              <Github size={15} />
            </a>
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4 className="text-sm font-semibold uppercase tracking-wide text-ink/50">
              {col.title}
            </h4>
            <ul className="mt-4 space-y-3">
              {col.links.map((link) => (
                <li key={link.label}>
                  {link.soon ? (
                    <span className="cursor-not-allowed text-sm text-ink/30" title="Coming soon">
                      {link.label}
                    </span>
                  ) : (
                    <Link to={link.to} className="text-sm text-ink/70 hover:text-ink">
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-ink/50">
        SHOP.CO © {new Date().getFullYear()}. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;