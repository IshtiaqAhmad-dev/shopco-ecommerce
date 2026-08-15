const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const generateOrderNumber = require('../utils/generateOrderNumber');

const SHIPPING_OPTIONS = {
  standard: { id: 'standard', label: 'Standard Delivery', fee: 10 },
  express: { id: 'express', label: 'Express Delivery', fee: 20 },
};

const ADMIN_FEE = 5;

const ALLOWED_PAYMENT_METHODS = ['cod', 'bank_transfer', 'card'];

// POST /api/orders — converts the caller's cart into an order.
exports.createOrder = async (req, res, next) => {
  try {
    console.log('DEBUG full req.body:', req.body);
    const { shippingAddress, shippingOptionId, paymentMethod, couponCode } = req.body;

    if (!shippingAddress?.fullName || !shippingAddress?.phone || !shippingAddress?.street || !shippingAddress?.country) {
      return res.status(400).json({
        success: false,
        message: 'shippingAddress is missing required fields',
        statusCode: 400,
      });
    }

    const shippingOption = SHIPPING_OPTIONS[shippingOptionId];
    if (!shippingOption) {
      return res
        .status(400)
        .json({ success: false, message: 'Invalid shippingOptionId', statusCode: 400 });
    }

    if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
      return res
        .status(400)
        .json({ success: false, message: 'Invalid paymentMethod', statusCode: 400 });
    }

    const cart = await Cart.findOne({ user: req.user.id }).populate({
      path: 'items.product',
      select: 'name images stock isActive',
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty', statusCode: 400 });
    }

    for (const item of cart.items) {
      const product = item.product;
      if (!product || product.isActive === false) {
        return res.status(400).json({
          success: false,
          message: `A product in your cart is no longer available`,
          statusCode: 400,
        });
      }
      if (typeof product.stock === 'number' && product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Not enough stock for "${product.name}"`,
          statusCode: 400,
        });
      }
    }

    const items = cart.items.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      image: item.product.images?.[0]?.url,
      variant: item.variant,
      quantity: item.quantity,
      price: item.price,
    }));

    const itemsPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shippingPrice = shippingOption.fee;

    let discount = 0;
    let appliedCoupon = null;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase().trim() });
      console.log('DEBUG couponCode:', couponCode, '| found coupon:', coupon);
      if (coupon && coupon.isActive && coupon.expiryDate >= new Date()) {
        const withinUsageLimit = coupon.usageLimit == null || coupon.usedCount < coupon.usageLimit;
        const meetsMinPurchase = itemsPrice >= (coupon.minPurchase || 0);
        if (withinUsageLimit && meetsMinPurchase) {
          discount =
            coupon.discountType === 'percentage'
              ? (itemsPrice * coupon.discountValue) / 100
              : coupon.discountValue;
          discount = Math.min(discount, itemsPrice);
          discount = Math.round(discount * 100) / 100;
          appliedCoupon = coupon;
        }
      }
    }

    const totalAmount = itemsPrice + shippingPrice + ADMIN_FEE - discount;

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user.id,
      items,
      shippingAddress,
      shippingOption: { id: shippingOption.id, label: shippingOption.label },
      paymentInfo: { method: paymentMethod, status: 'pending' },
      itemsPrice,
      shippingPrice,
      adminFee: ADMIN_FEE,
      discount,
      totalAmount,
    });

    if (appliedCoupon) {
      await Coupon.updateOne({ _id: appliedCoupon._id }, { $inc: { usedCount: 1 } });
    }

    if (paymentMethod !== 'card') {
      await Promise.all(
        cart.items.map((item) =>
          Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } })
        )
      );
    }
    cart.items = [];
    await cart.save();

    res.status(201).json({ success: true, data: { order } });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/my-orders
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort('-createdAt');
    res.status(200).json({ success: true, data: { orders } });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/:id — owner or admin only
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found', statusCode: 404 });
    }
    const isOwner = order.user.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order', statusCode: 403 });
    }
    res.status(200).json({ success: true, data: { order } });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders — Admin
exports.getAllOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = {};
    if (status) query.orderStatus = status;

    const skip = (Number(page) - 1) * Number(limit);

    const [orders, total] = await Promise.all([
      Order.find(query)
        .sort('-createdAt')
        .populate({ path: 'user', select: 'name email' })
        .skip(skip)
        .limit(Number(limit)),
      Order.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: orders,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/orders/:id/status — Admin
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status', statusCode: 400 });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found', statusCode: 404 });
    }

    order.orderStatus = status;
    if (status === 'delivered') {
      order.isDelivered = true;
      order.deliveredAt = new Date();
    }
    await order.save();

    res.status(200).json({ success: true, data: { order } });
  } catch (err) {
    next(err);
  }
};

// PUT /api/orders/:id/pay — Private (owner)
exports.markOrderPaid = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found', statusCode: 404 });
    }
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized', statusCode: 403 });
    }

    order.isPaid = true;
    order.paidAt = new Date();
    order.paymentInfo.status = 'paid';
    await order.save();

    res.status(200).json({ success: true, data: { order } });
  } catch (err) {
    next(err);
  }
};