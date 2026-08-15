import { Routes, Route } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import Home from '../pages/Home';
import CategoryPage from '../pages/CategoryPage';
import ProductDetail from '../pages/ProductDetail';
import CartPage from '../pages/CartPage';
import Checkout from '../pages/Checkout';
import OrderHistory from '../pages/OrderHistory';
import OrderDetail from '../pages/OrderDetail';
import OrderSuccess from '../pages/OrderSuccess';
import AdminCoupons from '../admin/pages/AdminCoupons';
import OrderCancel from '../pages/OrderCancel';
import Login from '../pages/Login';
import Register from '../pages/Register';
import NotFound from '../pages/NotFound';

import AdminRoute from './AdminRoute';
import AdminLayout from '../admin/layouts/AdminLayout';
import DashboardHome from '../admin/pages/DashboardHome';
import ProductList from '../admin/pages/ProductList';
import ProductForm from '../admin/pages/ProductForm';
import AdminOrderList from '../admin/pages/OrderList';
import AdminOrderDetail from '../admin/pages/OrderDetail';
import UserList from '../admin/pages/UserList';
import CategoryListAdmin from '../admin/pages/CategoryList';
import CategoryFormAdmin from '../admin/pages/CategoryForm';

const AppRoutes = () => (
  <Routes>
    <Route element={<MainLayout />}>
      <Route path="/" element={<Home />} />
      <Route path="/shop" element={<CategoryPage />} />
      <Route path="/product/:id" element={<ProductDetail />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/orders" element={<OrderHistory />} />
      <Route path="/orders/:id" element={<OrderDetail />} />
      <Route path="/order/success" element={<OrderSuccess />} />
      <Route path="/order/cancel" element={<OrderCancel />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<NotFound />} />
    </Route>

    <Route element={<AdminRoute />}>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<DashboardHome />} />
        <Route path="products" element={<ProductList />} />
        <Route path="products/new" element={<ProductForm />} />
        <Route path="products/:id/edit" element={<ProductForm />} />
        <Route path="orders" element={<AdminOrderList />} />
        <Route path="orders/:id" element={<AdminOrderDetail />} />
        <Route path="users" element={<UserList />} />
        <Route path="categories" element={<CategoryListAdmin />} />
        <Route path="categories/new" element={<CategoryFormAdmin />} />
        <Route path="categories/:id/edit" element={<CategoryFormAdmin />} />
        <Route path="coupons" element={<AdminCoupons />} />
      </Route>
    </Route>
  </Routes>
);

export default AppRoutes;