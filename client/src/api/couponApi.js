import axiosInstance from './axiosInstance';

export const applyCoupon = async (code, subtotal) => {
  const { data } = await axiosInstance.post('/coupons/apply', { code, subtotal });
  return data.data;
};

export const getCoupons = async () => {
  const { data } = await axiosInstance.get('/coupons');
  return data;
};

export const createCoupon = async (payload) => {
  const { data } = await axiosInstance.post('/coupons', payload);
  return data.data;
};

export const deleteCoupon = async (id) => {
  await axiosInstance.delete(`/coupons/${id}`);
};