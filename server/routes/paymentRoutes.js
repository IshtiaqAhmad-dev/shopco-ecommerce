const express = require('express');
const { protect } = require('../middleware/auth'); // assumed from Section 8.1 (Phase 1)
const { createCheckoutSession } = require('../controllers/paymentController');

// Section 7.8 — Payment Routes (/api/payments).
// NOTE: only createCheckoutSession is mounted here. The webhook is
// deliberately NOT part of this router — see the server.js snippet below.
const router = express.Router();

router.post('/create-checkout-session', protect, createCheckoutSession);

module.exports = router;

// ---------------------------------------------------------------------
// Mount in server.js:
//
//   const { stripeWebhook } = require('./controllers/paymentController');
//
//   // MUST be registered BEFORE app.use(express.json()) — Stripe's
//   // signature verification needs the raw, unparsed request body. If
//   // express.json() runs first, req.body is already a parsed object and
//   // constructEvent() will throw a signature-mismatch error.
//   app.post(
//     '/api/payments/webhook',
//     express.raw({ type: 'application/json' }),
//     stripeWebhook
//   );
//
//   app.use(express.json()); // your existing global JSON parser
//   // ...other app.use(...) middleware...
//
//   app.use('/api/payments', require('./routes/paymentRoutes'));
//   app.use('/api/orders', require('./routes/orderRoutes'));
// ---------------------------------------------------------------------
