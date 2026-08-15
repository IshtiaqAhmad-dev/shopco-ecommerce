import axiosInstance from './axiosInstance';

// Mirrors Section 7.5 — Order Routes (/api/orders). Only the customer-
// facing endpoints are used by the storefront; the Admin-only rows
// (GET /, PUT /:id/status) exist on the backend but have no UI here yet.

export const createOrder = async ({ shippingAddress, shippingOptionId, paymentMethod, couponCode }) => {
  const { data } = await axiosInstance.post('/orders', {
    shippingAddress,
    shippingOptionId,
    paymentMethod,
    ...(couponCode && { couponCode }),
  });
  return data.data.order;
};

export const fetchMyOrders = async () => {
  const { data } = await axiosInstance.get('/orders/my-orders');
  return data.data.orders;
};

export const fetchOrderById = async (id) => {
  const { data } = await axiosInstance.get(`/orders/${id}`);
  return data.data.order;
};

// Manual "mark as paid" — see the placeholder note in orderController.js.
// Not wired into the checkout flow in this phase; kept here so the order
// detail page can offer it for cod/bank_transfer orders if wanted.
export const markOrderPaid = async (id) => {
  const { data } = await axiosInstance.put(`/orders/${id}/pay`);
  return data.data.order;
};