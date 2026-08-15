const Stripe = require('stripe');

// Section 3.2 — Stripe / JazzCash / Easypaisa API. Stripe only in this
// phase per the request. Requires STRIPE_SECRET_KEY in server/.env.
if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('[stripe] STRIPE_SECRET_KEY is not set — payment routes will fail.');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

module.exports = stripe;
