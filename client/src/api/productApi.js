import axiosInstance from './axiosInstance';

export const fetchProducts = async (params = {}) => {
  const { data } = await axiosInstance.get('/products', { params });
  return { products: data.data, pagination: data.pagination };
};

export const fetchProductById = async (idOrSlug) => {
  const { data } = await axiosInstance.get(`/products/${idOrSlug}`);
  return data.data;
};