import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="container flex flex-col items-center gap-4 py-24 text-center">
    <h1 className="font-display text-6xl font-black">404</h1>
    <p className="text-ink/60">We couldn't find the page you're looking for.</p>
    <Link to="/" className="mt-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-paper">
      Back to home
    </Link>
  </div>
);

export default NotFound;
