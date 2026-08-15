const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');

const recalculateProductRatings = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId } },
    { $group: { _id: '$product', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  const ratingsAverage = stats.length ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const numReviews = stats.length ? stats[0].count : 0;

  await Product.findByIdAndUpdate(productId, { ratingsAverage, numReviews });
};

exports.getProductReviews = async (req, res, next) => {
  try {
    const { id } = req.params;
    const reviews = await Review.find({ product: id })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: reviews });
  } catch (err) {
    next(err);
  }
};

exports.createProductReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user._id;

    if (!rating || !comment) {
      return res.status(400).json({ success: false, message: 'Rating and comment are required' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const hasDeliveredOrder = await Order.exists({
      user: userId,
      orderStatus: 'delivered',
      'items.product': id,
    });

    if (!hasDeliveredOrder) {
      return res.status(403).json({
        success: false,
        message: 'You can only review products from delivered orders',
      });
    }

    // If this user already reviewed this product, overwrite it instead of
    // erroring out — upsert on the (product, user) unique pair.
    const review = await Review.findOneAndUpdate(
      { product: id, user: userId },
      { rating: Number(rating), comment, product: id, user: userId },
      { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
    );

    await recalculateProductRatings(product._id);

    const populated = await review.populate('user', 'name');

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};