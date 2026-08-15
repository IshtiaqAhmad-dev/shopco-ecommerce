const mongoose = require('mongoose');

// Section 5.2 — Cart collection: { items: [{ product, quantity }] }.
// `price` is added here as a snapshot of the product's price at add-time
// (Section 5.1's ER diagram lists it on Order line items; the cart needs
// the same idea so totals don't silently shift if a product's price
// changes while it's sitting in someone's cart).
const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
      default: 1,
    },
    price: {
      type: Number,
      required: true,
    },
    variant: {
      size: String,
      color: String,
    },
  },
  { _id: false }
);

// Section 5.1 shows Cart 1:1 User — one cart document per user, created
// lazily on first request (see getOrCreateCart in cartController).
const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    items: [cartItemSchema],
  },
  { timestamps: true }
);

cartSchema.virtual('subtotal').get(function () {
  return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
});

cartSchema.set('toJSON', { virtuals: true });
cartSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Cart', cartSchema);
