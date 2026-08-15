import axiosInstance from './axiosInstance';

// Mirrors the `wishlist` field on User (Section 5.2). The doc doesn't give
// wishlist its own route table under Section 7, so this is mounted at
// /api/users/wishlist — see server/routes/wishlistRoutes.js.

const normalizeWishlist = (products = []) =>
  products.map((p) => ({
    productId: p._id,
    name: p.name,
    slug: p.slug,
    image: p.images?.[0]?.url,
    price: p.discountPrice ?? p.price,
    stock: p.stock,
    ratingsAverage: p.ratingsAverage,
  }));

export const fetchWishlist = async () => {
  const { data } = await axiosInstance.get('/users/wishlist');
  return normalizeWishlist(data.data.wishlist);
};

export const addWishlistItem = async (productId) => {
  const { data } = await axiosInstance.post(`/users/wishlist/${productId}`);
  return normalizeWishlist(data.data.wishlist);
};

export const removeWishlistItem = async (productId) => {
  const { data } = await axiosInstance.delete(`/users/wishlist/${productId}`);
  return normalizeWishlist(data.data.wishlist);
};
