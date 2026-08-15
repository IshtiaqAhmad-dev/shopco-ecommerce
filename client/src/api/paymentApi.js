import axiosInstance from './axiosInstance';

// Mirrors Section 7.8 — Payment Routes (/api/payments). Only the
// checkout-session endpoint is called from the client; the webhook is
// server-to-server (Stripe -> backend) and never called from here.

export const createCheckoutSession = async (orderId) => {
  const { data } = await axiosInstance.post('/payments/create-checkout-session', { orderId });
  return data.data.url;
};
