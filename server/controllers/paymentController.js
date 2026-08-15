const stripe = require('../config/stripe');
const Order = require('../models/Order');
const Product = require('../models/Product'); // assumed from Section 5.2 (Phase 2)

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// POST /api/payments/create-checkout-session — Private (owner of the order).
// Order must already exist (created via POST /api/orders with
// paymentMethod: 'card') — this endpoint just starts the Stripe Checkout
// session for it. It never creates or prices anything on its own; every
// amount is pulled straight from the already-computed Order document, so
// nothing here can be tampered with client-side.
exports.createCheckoutSession = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    if (!orderId) {
      return res.status(400).json({ success: false, message: 'orderId is required', statusCode: 400 });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found', statusCode: 404 });
    }
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized', statusCode: 403 });
    }
    if (order.paymentInfo.method !== 'card') {
      return res
        .status(400)
        .json({ success: false, message: 'Order is not set up for card payment', statusCode: 400 });
    }
    if (order.isPaid) {
      return res.status(400).json({ success: false, message: 'Order is already paid', statusCode: 400 });
    }

    const lineItems = order.items.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: { name: item.name },
        unit_amount: Math.round(item.price * 100), // Stripe wants integer cents
      },
      quantity: item.quantity,
    }));

    // Shipping + admin fee collapsed into one line item — Stripe Checkout
    // has no bare "fee" concept, every line needs a product_data.name.
    const feesTotal = order.shippingPrice + order.adminFee;
    if (feesTotal > 0) {
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: { name: 'Shipping & Fees' },
          unit_amount: Math.round(feesTotal * 100),
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      // Managed Payments is disabled for this session. Per Stripe's
      // eligibility docs, Managed Payments only supports digital products
      // (software, e-books, courses, etc.) — physical goods (what this
      // store sells) are explicitly unsupported, so no product tax code
      // would ever be accepted. Disabling it here restores normal
      // Checkout behavior, where payment_method_types is valid again.
      managed_payments: { enabled: false },
      payment_method_types: ['card'],
      line_items: lineItems,
      success_url: `${CLIENT_URL}/order/success?session_id={CHECKOUT_SESSION_ID}&orderId=${order._id}`,
      cancel_url: `${CLIENT_URL}/order/cancel?orderId=${order._id}`,
      client_reference_id: order._id.toString(),
      // Primary lookup key the webhook uses — metadata survives on both
      // the session and the resulting payment_intent.
      metadata: { orderId: order._id.toString() },
    });

    // Store the session id now so the order can be traced back to Stripe
    // even if the webhook is delayed or never arrives (e.g. local testing
    // without the CLI running).
    order.paymentInfo.transactionId = session.id;
    await order.save();

    res.status(200).json({ success: true, data: { url: session.url } });
  } catch (err) {
    next(err);
  }
};

// POST /api/payments/webhook — Public, but verified via Stripe's signature
// header (this is what makes it trustworthy, per Section 11.2's warning to
// never trust the frontend for payment confirmation). Requires the raw
// request body — see server.js wiring note in paymentRoutes.js.
exports.stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('[stripe webhook] signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;

    try {
      const order = await Order.findById(orderId);

      // Idempotency guard: Stripe retries webhooks it didn't get a 2xx for,
      // and the same event can legitimately arrive more than once. Without
      // this check a retry would decrement stock a second time.
      if (order && !order.isPaid) {
        order.isPaid = true;
        order.paidAt = new Date();
        order.paymentInfo.status = 'paid';
        order.paymentInfo.transactionId = session.payment_intent || session.id;
        await order.save();

        // Stock is decremented here (payment confirmed) rather than at
        // order creation — see orderController.js, createOrder() skips the
        // decrement for paymentMethod: 'card' for exactly this reason.
        await Promise.all(
          order.items.map((item) =>
            Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } })
          )
        );
      }
    } catch (err) {
      // Log and still return 200 below — a 5xx here would make Stripe
      // retry indefinitely for what might be a transient DB error, and the
      // idempotency guard above makes a later successful retry safe anyway.
      console.error('[stripe webhook] error handling checkout.session.completed:', err);
    }
  }

  // Other event types (e.g. checkout.session.expired, payment_intent.payment_failed)
  // aren't handled in this phase — acknowledge everything else so Stripe
  // doesn't keep retrying events we don't care about.
  res.status(200).json({ received: true });
};