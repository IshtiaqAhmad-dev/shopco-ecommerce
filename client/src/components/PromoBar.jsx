import { X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { dismissPromoBar } from '../app/slices/uiSlice';

const PromoBar = () => {
  const open = useSelector((state) => state.ui.promoBarOpen);
  const dispatch = useDispatch();

  if (!open) return null;

  return (
    <div className="relative bg-ink px-4 py-2.5 text-center text-xs text-paper sm:text-sm">
      <p>
        Sign up and get 20% off your first order.{' '}
        <Link to="/register" className="underline underline-offset-2">
          Sign Up Now
        </Link>
      </p>
      <button
        type="button"
        onClick={() => dispatch(dismissPromoBar())}
        aria-label="Dismiss announcement"
        className="absolute right-4 top-1/2 -translate-y-1/2 text-paper/80 hover:text-paper"
      >
        <X size={16} />
      </button>
    </div>
  );
};

export default PromoBar;