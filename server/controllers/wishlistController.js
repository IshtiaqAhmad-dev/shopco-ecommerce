const User = require('../models/User'); // assumed from Section 5.2 (Phase 1)
const Product = require('../models/Product');

const WISHLIST_POPULATE = 'name slug images price discountPrice stock ratingsAverage';

const sendWishlist = async (res, userId) => {
  const user = await User.findById(userId).populate({ path: 'wishlist', select: WISHLIST_POPULATE });
  res.status(200).json({ success: true, data: { wishlist: user.wishlist } });
};

// GET /api/users/wishlist
exports.getWishlist = async (req, res, next) => {
  try {
    await sendWishlist(res, req.user.id);
  } catch (err) {
    next(err);
  }
};

// POST /api/users/wishlist/:productId
exports.addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const product = await Product.findById(productId);
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: 'Product not found', statusCode: 404 });
    }

    // $addToSet keeps this idempotent — adding a product already on the
    // wishlist is a no-op rather than a duplicate entry.
    await User.findByIdAndUpdate(req.user.id, { $addToSet: { wishlist: productId } });
    await sendWishlist(res, req.user.id);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/users/wishlist/:productId
exports.removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;
    await User.findByIdAndUpdate(req.user.id, { $pull: { wishlist: productId } });
    await sendWishlist(res, req.user.id);
  } catch (err) {
    next(err);
  }
};
