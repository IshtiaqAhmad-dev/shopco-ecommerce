import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import AppRoutes from './routes/AppRoutes';
import { loadCategories } from './app/slices/categoriesSlice';
import { loadCart } from './app/slices/cartSlice';
import { loadWishlist } from './app/slices/wishlistSlice';
import { checkAuth } from './app/slices/authSlice';

const App = () => {
  const dispatch = useDispatch();

  // Categories power the Shop nav dropdown, the home page tiles, and the
  // shop filter sidebar — loaded once at the root instead of in each page.
  // Cart loads the DB cart if logged in, or the guest localStorage cart
  // otherwise (see cartSlice.js). Wishlist silently no-ops for guests —
  // its `requiresAuth` flag just stays true until someone logs in.
  // checkAuth restores the logged-in user from the httpOnly cookie on
  // every fresh page load (e.g. typing a URL directly, or refreshing) —
  // without this, Redux's auth state resets to null on every reload even
  // though the cookie/session is still valid.
  useEffect(() => {
    dispatch(checkAuth());
    dispatch(loadCategories());
    dispatch(loadCart());
    dispatch(loadWishlist());
  }, [dispatch]);

  return <AppRoutes />;
};

export default App;