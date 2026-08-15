import axiosInstance from './axiosInstance';

// Mirrors Section 7.4 — Cart Routes (/api/cart). Every route is Private
// (protect middleware on the backend), so a 401 here is the frontend's
// signal to fall back to the localStorage guest cart — see cartSlice.js.

const normalizeCart = (cart) =>
  (cart?.items || []).map((item) => {
    const product = item.product || {};
    return {
      lineId: `${product._id}::${item.variant?.size || ''}::${item.variant?.color || ''}`,
      productId: product._id,
      name: product.name,
      image: product.images?.[0]?.url,
      slug: product.slug,
      stock: product.stock,
      price: item.price, // snapshot at add-time
      originalPrice: product.price, // current catalog price, for showing a sale strike-through
      variant: item.variant || {},
      qty: item.quantity,
    };
  });

export const fetchCart = async () => {
  const { data } = await axiosInstance.get('/cart');
  return normalizeCart(data.data.cart);
};

export const addCartItem = async ({ productId, quantity = 1, variant = {} }) => {
  const { data } = await axiosInstance.post('/cart/add', { productId, quantity, variant });
  return normalizeCart(data.data.cart);
};

export const updateCartItem = async ({ productId, quantity, variant = {} }) => {
  const { data } = await axiosInstance.put('/cart/update', { productId, quantity, variant });
  return normalizeCart(data.data.cart);
};

export const removeCartItem = async ({ productId, variant = {} }) => {
  const { data } = await axiosInstance.delete(`/cart/remove/${productId}`, {
    params: { size: variant.size, color: variant.color },
  });
  return normalizeCart(data.data.cart);
};

export const clearCartApi = async () => {
  const { data } = await axiosInstance.delete('/cart/clear');
  return normalizeCart(data.data.cart);
};

// items: [{ productId, quantity, variant }] — the shape stored in
// localStorage by src/utils/guestCart.js
export const mergeGuestCartApi = async (items) => {
  const { data } = await axiosInstance.post('/cart/merge', { items });
  return normalizeCart(data.data.cart);
};
