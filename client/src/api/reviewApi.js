import axiosInstance from './axiosInstance';

export const getProductReviews = async (productId) => {
  const { data } = await axiosInstance.get(`/products/${productId}/reviews`);
  return data.data;
};

export const submitProductReview = async (productId, { rating, comment }) => {
  const { data } = await axiosInstance.post(`/products/${productId}/reviews`, { rating, comment });
  return data.data;
};