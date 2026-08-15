import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

const AdminRoute = () => {
  const { user, status } = useSelector((state) => state.auth || {});

  // 'idle' means checkAuth hasn't resolved yet on a fresh page load —
  // treat it the same as 'loading' so we don't redirect before we know
  // whether the session cookie is actually valid.
  if (status === 'loading' || status === 'idle') {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-gray-500">
        Checking access...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default AdminRoute;