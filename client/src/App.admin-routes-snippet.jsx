/*
  This is NOT a standalone file — it's a snippet showing what to add to your
  existing client/src/App.jsx (or wherever your <Routes> live) to wire up
  the new admin section. Merge the imports and the <Route> block below into
  your existing router; do not overwrite your current routes.
*/

// --- add these imports near your other imports ---
import AdminRoute from './routes/AdminRoute';
import AdminLayout from './admin/layouts/AdminLayout';
import DashboardHome from './admin/pages/DashboardHome';
import ProductList from './admin/pages/ProductList';
import ProductForm from './admin/pages/ProductForm';
import OrderList from './admin/pages/OrderList';
import OrderDetail from './admin/pages/OrderDetail';
import UserList from './admin/pages/UserList';

// --- add this block inside your existing <Routes>...</Routes> ---
<Route element={<AdminRoute />}>
  <Route path="/admin" element={<AdminLayout />}>
    <Route index element={<DashboardHome />} />
    <Route path="products" element={<ProductList />} />
    <Route path="products/new" element={<ProductForm />} />
    <Route path="products/:id/edit" element={<ProductForm />} />
    <Route path="orders" element={<OrderList />} />
    <Route path="orders/:id" element={<OrderDetail />} />
    <Route path="users" element={<UserList />} />
  </Route>
</Route>;
