import axios from 'axios';

// Section 3.1 — Axios HTTP requests. Single configured instance reused by
// every api/*.js module so base URL, credentials, and error shape stay
// consistent across the storefront.
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true, // Section 8.1 — backend issues the JWT as an HTTP-only cookie
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- Silent refresh-on-401 ---
// The access token cookie expires after 15 minutes (Section 8.1). Rather
// than log the user out, the first 401 after expiry triggers a call to
// /auth/refresh using the refreshToken saved at login; if that succeeds,
// the original request is retried automatically and the user never
// notices. Multiple requests failing at once share a single refresh call
// via the `queue`, instead of each firing its own refresh.
let isRefreshing = false;
let queue = [];

const processQueue = (error) => {
  queue.forEach(({ resolve, reject }) => (error ? reject(error) : resolve()));
  queue = [];
};

const normalizeError = (error, overrideMessage) => {
  const message =
    overrideMessage ||
    error.response?.data?.message ||
    error.message ||
    'Something went wrong. Please try again.';
  const normalized = new Error(message);
  normalized.status = error.response?.status;
  return normalized;
};

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    const isAuthCall =
      originalRequest.url?.includes('/auth/login') ||
      originalRequest.url?.includes('/auth/register') ||
      originalRequest.url?.includes('/auth/refresh');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthCall) {
      const refreshToken = sessionStorage.getItem('refreshToken');

      if (!refreshToken) {
        return Promise.reject(normalizeError(error));
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          queue.push({ resolve, reject });
        })
          .then(() => axiosInstance(originalRequest))
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await axiosInstance.post('/auth/refresh', { refreshToken });
        isRefreshing = false;
        processQueue(null);
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        isRefreshing = false;
        processQueue(refreshError);
        sessionStorage.removeItem('refreshToken');
        return Promise.reject(normalizeError(refreshError, 'Session expired. Please log in again.'));
      }
    }

    return Promise.reject(normalizeError(error));
  }
);

export default axiosInstance;