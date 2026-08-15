const mongoose = require('mongoose');

// Section 5.2 — Order collection. Line items are snapshotted (name, price,
// image) at order-creation time rather than referencing live Product docs,
// so an order's contents never silently change if a product is edited or
// deleted later.
const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    image: String,
    variant: { size: String, color: String },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true },
  },
  { _id: false }
);

const shippingAddressSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: String,
    zip: String,
    country: { type: String, required: true },
  },
  { _id: false }
);

// Section 11 lists Stripe / JazzCash / Easypaisa / COD as the eventual
// providers. Until that phase, `method` just records the customer's
// choice and `status` stays 'pending' — see orderController.createOrder.
const paymentInfoSchema = new mongoose.Schema(
  {
    method: {
      type: String,
      enum: ['cod', 'bank_transfer', 'card'],
      required: true,
    },
    transactionId: { type: String, default: null },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending',
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: { type: [orderItemSchema], validate: (v) => v.length > 0 },
    shippingAddress: { type: shippingAddressSchema, required: true },

    // Chosen at checkout from a small server-validated list (see
    // SHIPPING_OPTIONS in orderController.js) rather than freeform input,
    // so a client can't submit an arbitrary fee.
    shippingOption: {
      id: { type: String, required: true },
      label: { type: String, required: true },
    },

    paymentInfo: { type: paymentInfoSchema, required: true },

    itemsPrice: { type: Number, required: true },
    shippingPrice: { type: Number, required: true },
    adminFee: { type: Number, required: true, default: 0 },
    // Coupons are a separate, not-yet-built phase (Section 7.7) — this
    // field exists so the total math has a home for it later, but nothing
    // in this phase ever sets it above 0.
    discount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },

    orderStatus: {
      type: String,
      enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    isPaid: { type: Boolean, default: false },
    paidAt: Date,
    isDelivered: { type: Boolean, default: false },
    deliveredAt: Date,
  },
  { timestamps: true }
);

orderSchema.index({ user: 1, createdAt: -1 }); // Section 5.3 — order history lookups

module.exports = mongoose.model('Order', orderSchema);
