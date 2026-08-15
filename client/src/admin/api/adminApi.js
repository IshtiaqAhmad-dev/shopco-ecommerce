import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Shared axios instance — sends the httpOnly JWT cookie set at login
const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

// ---------- Dashboard ----------
export const fetchStats = () => api.get('/admin/stats').then((res) => res.data.data);

export const fetchRecentOrders = (limit = 5) =>
  api.get(`/admin/orders/recent?limit=${limit}`).then((res) => res.data.data);

export const fetchLowStockProducts = (threshold = 5) =>
  api.get(`/admin/products/low-stock?threshold=${threshold}`).then((res) => res.data.data);

// ---------- Products ----------
// Backend shape: { success, data: [...], pagination: { total, page, pages } }
// Normalized here to { data, page, pages, total } so page components don't
// need to know about the nested "pagination" key.
export const fetchProducts = ({ page = 1, limit = 10, search = '', sort = '-createdAt' } = {}) =>
  api
    .get('/products', { params: { page, limit, search, sort } })
    .then((res) => ({
      data: res.data.data,
      page: res.data.pagination?.page ?? page,
      pages: res.data.pagination?.pages ?? 1,
      total: res.data.pagination?.total ?? res.data.data.length,
    }));

export const fetchProduct = (id) => api.get(`/products/${id}`).then((res) => res.data.data);

// Plain JSON — no file upload. `payload.images` is expected to be a single
// image URL string (or adapt to an array of URL strings if your Product
// schema's images field takes more than one).
export const createProduct = (payload) =>
  api.post('/products', payload).then((res) => res.data.data);

export const updateProduct = (id, payload) =>
  api.put(`/products/${id}`, payload).then((res) => res.data.data);

export const deleteProduct = (id) => api.delete(`/products/${id}`).then((res) => res.data);

// ---------- Categories ----------
export const fetchCategories = () => api.get('/categories').then((res) => res.data.data);
export const createCategory = (payload) =>
  api.post('/categories', payload).then((res) => res.data.data);

export const updateCategory = (id, payload) =>
  api.put(`/categories/${id}`, payload).then((res) => res.data.data);

export const deleteCategory = (id) => api.delete(`/categories/${id}`).then((res) => res.data);

// ---------- Orders ----------
// Backend shape: { success, data: [...], pagination: { total, page, pages } }
export const fetchOrders = ({ page = 1, limit = 10, status = '' } = {}) =>
  api
    .get('/orders', { params: { page, limit, status } })
    .then((res) => ({
      data: res.data.data,
      page: res.data.pagination?.page ?? page,
      pages: res.data.pagination?.pages ?? 1,
      total: res.data.pagination?.total ?? res.data.data.length,
    }));

export const fetchOrder = (id) => api.get(`/orders/${id}`).then((res) => res.data.data);

export const updateOrderStatus = (id, orderStatus) =>
  api.put(`/orders/${id}/status`, { status: orderStatus }).then((res) => res.data.data);

// ---------- Users ----------
// Admin routes (adminController.js) already return a flat shape:
// { success, count, total, page, pages, data } — unchanged here.
export const fetchUsers = ({ page = 1, limit = 10, search = '' } = {}) =>
  api.get('/admin/users', { params: { page, limit, search } }).then((res) => res.data);

export const updateUserRole = (id, role) =>
  api.put(`/admin/users/${id}/role`, { role }).then((res) => res.data.data);

export const toggleUserBlock = (id) =>
  api.put(`/admin/users/${id}/block`).then((res) => res.data.data);

export const deleteUser = (id) => api.delete(`/admin/users/${id}`).then((res) => res.data);

export default api;
