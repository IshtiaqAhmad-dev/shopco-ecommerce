const Coupon = require('../models/Coupon');

exports.getCoupons = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [coupons, total] = await Promise.all([
      Coupon.find().sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Coupon.countDocuments(),
    ]);

    res.json({
      success: true,
      data: coupons,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
    });
  } catch (err) {
    next(err);
  }
};

exports.createCoupon = async (req, res, next) => {
  try {
    const { code, discountType, discountValue, minPurchase, expiryDate, usageLimit } = req.body;

    if (!code || !discountType || discountValue == null || !expiryDate) {
      return res.status(400).json({ success: false, message: 'Missing required coupon fields' });
    }

    const coupon = await Coupon.create({
      code: code.toUpperCase().trim(),
      discountType,
      discountValue,
      minPurchase: minPurchase || 0,
      expiryDate,
      usageLimit: usageLimit || null,
    });

    res.status(201).json({ success: true, data: coupon });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Coupon code already exists' });
    }
    next(err);
  }
};

exports.deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }
    res.json({ success: true, message: 'Coupon deleted' });
  } catch (err) {
    next(err);
  }
};

exports.applyCoupon = async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;

    if (!code || subtotal == null) {
      return res.status(400).json({ success: false, message: 'Code and subtotal are required' });
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase().trim() });

    if (!coupon || !coupon.isActive) {
      return res.status(404).json({ success: false, message: 'Invalid coupon code' });
    }

    if (coupon.expiryDate < new Date()) {
      return res.status(400).json({ success: false, message: 'This coupon has expired' });
    }

    if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ success: false, message: 'This coupon has reached its usage limit' });
    }

    if (subtotal < coupon.minPurchase) {
      return res.status(400).json({
        success: false,
        message: `Minimum purchase of ${coupon.minPurchase} required for this coupon`,
      });
    }

    let discount =
      coupon.discountType === 'percentage'
        ? (subtotal * coupon.discountValue) / 100
        : coupon.discountValue;

    discount = Math.min(discount, subtotal);
    discount = Math.round(discount * 100) / 100;

    res.json({
      success: true,
      data: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discount,
      },
    });
  } catch (err) {
    next(err);
  }
};