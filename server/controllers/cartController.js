const Cart = require('../models/Cart');
const Product = require('../models/Product');

// NOTE ON ASSUMPTIONS: the Product/User models and the `protect` auth
// middleware referenced across this file are the ones from Phases 1-2
// (Sections 5.2 and 8.1/8.2 of the doc) — they weren't included in this
// pass, so this file is written against the documented shape only. If
// your actual Product schema uses different field names (e.g. `active`
// instead of `isActive`), adjust the two spots marked below.

// Every cart response is populated with just enough product data to
// render a line item without a second round trip from the client.
const PRODUCT_POPULATE = 'name slug images price discountPrice stock isActive';

const sameVariant = (a = {}, b = {}) =>
  (a.size || '') === (b.size || '') && (a.color || '') === (b.color || '');

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
};

const sendCart = async (res, cart) => {
  await cart.populate({ path: 'items.product', select: PRODUCT_POPULATE });
  res.status(200).json({ success: true, data: { cart } });
};

// GET /api/cart
exports.getCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user.id);
    await sendCart(res, cart);
  } catch (err) {
    next(err);
  }
};

// POST /api/cart/add  { productId, quantity, variant: { size, color } }
exports.addItem = async (req, res, next) => {
  try {
    const { productId, quantity = 1, variant = {} } = req.body;

    if (!productId) {
      return res
        .status(400)
        .json({ success: false, message: 'productId is required', statusCode: 400 });
    }
    if (quantity < 1) {
      return res
        .status(400)
        .json({ success: false, message: 'quantity must be at least 1', statusCode: 400 });
    }

    const product = await Product.findById(productId);
    if (!product || product.isActive === false) {
      // ^ adjust `isActive` here if your Product schema names this field differently
      return res
        .status(404)
        .json({ success: false, message: 'Product not found', statusCode: 404 });
    }
    if (typeof product.stock === 'number' && product.stock < quantity) {
      return res
        .status(400)
        .json({ success: false, message: 'Not enough stock available', statusCode: 400 });
    }

    const price = product.discountPrice ?? product.price;
    const cart = await getOrCreateCart(req.user.id);

    const existing = cart.items.find(
      (item) => item.product.toString() === productId && sameVariant(item.variant, variant)
    );

    if (existing) {
      existing.quantity += quantity;
      existing.price = price; // refresh snapshot in case the price changed since it was first added
    } else {
      cart.items.push({ product: productId, quantity, price, variant });
    }

    await cart.save();
    await sendCart(res, cart);
  } catch (err) {
    next(err);
  }
};

// PUT /api/cart/update  { productId, quantity, variant }
exports.updateItem = async (req, res, next) => {
  try {
    const { productId, quantity, variant = {} } = req.body;

    if (!productId || quantity == null) {
      return res.status(400).json({
        success: false,
        message: 'productId and quantity are required',
        statusCode: 400,
      });
    }
    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'quantity must be at least 1 — use DELETE /remove instead',
        statusCode: 400,
      });
    }

    const cart = await getOrCreateCart(req.user.id);
    const item = cart.items.find(
      (i) => i.product.toString() === productId && sameVariant(i.variant, variant)
    );

    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: 'Item not in cart', statusCode: 404 });
    }

    item.quantity = quantity;
    await cart.save();
    await sendCart(res, cart);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/cart/remove/:productId?size=&color=
// Variant travels as a query string since DELETE requests conventionally
// carry no body — the frontend's cartApi.js sends it this way.
exports.removeItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { size, color } = req.query;

    const cart = await getOrCreateCart(req.user.id);
    cart.items = cart.items.filter(
      (item) => !(item.product.toString() === productId && sameVariant(item.variant, { size, color }))
    );

    await cart.save();
    await sendCart(res, cart);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/cart/clear
exports.clearCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user.id);
    cart.items = [];
    await cart.save();
    await sendCart(res, cart);
  } catch (err) {
    next(err);
  }
};

// POST /api/cart/merge  { items: [{ productId, quantity, variant }] }
// Not in the original Section 7.4 table — added to support the guest-cart
// merge-on-login flow that Section 10 calls out explicitly ("guest cart in
// localStorage merged on login"). Call this once, right after login,
// with whatever was in localStorage.
exports.mergeGuestCart = async (req, res, next) => {
  try {
    const { items = [] } = req.body;
    const cart = await getOrCreateCart(req.user.id);

    for (const guestItem of items) {
      const product = await Product.findById(guestItem.productId);
      if (!product || product.isActive === false) continue; // skip products removed/deactivated since being added

      const price = product.discountPrice ?? product.price;
      const variant = guestItem.variant || {};
      const existing = cart.items.find(
        (item) => item.product.toString() === guestItem.productId && sameVariant(item.variant, variant)
      );

      if (existing) {
        existing.quantity += guestItem.quantity || 1;
        existing.price = price;
      } else {
        cart.items.push({
          product: guestItem.productId,
          quantity: guestItem.quantity || 1,
          price,
          variant,
        });
      }
    }

    await cart.save();
    await sendCart(res, cart);
  } catch (err) {
    next(err);
  }
};
