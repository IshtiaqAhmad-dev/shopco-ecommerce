import axiosInstance from './axiosInstance';

// Mirrors Section 7.3 — Category Routes (/api/categories). Storefront only
// needs the public list endpoint.
export const fetchCategories = async () => {
  const { data } = await axiosInstance.get('/categories');
 return data.data;
};
