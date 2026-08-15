import axiosInstance from './axiosInstance';

export const registerUser = async ({ name, email, password }) => {
  const { data } = await axiosInstance.post('/auth/register', { name, email, password });
  return data.data.user;
};

export const loginUser = async ({ email, password }) => {
  const { data } = await axiosInstance.post('/auth/login', { email, password });
  // refreshToken only comes back in the response body (never as a cookie),
  // so the frontend has to hold onto it itself — sessionStorage clears
  // automatically when the tab closes, which is an acceptable trade-off
  // for a refresh token's lifetime here.
  if (data.data.refreshToken) {
    sessionStorage.setItem('refreshToken', data.data.refreshToken);
  }
  return data.data.user;
};

export const logoutUser = async () => {
  await axiosInstance.post('/auth/logout');
  sessionStorage.removeItem('refreshToken');
};

export const fetchCurrentUser = async () => {
  const { data } = await axiosInstance.get('/auth/me');
  return data.data.user;
};