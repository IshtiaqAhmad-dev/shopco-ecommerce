const express = require('express');
const { protect } = require('../middleware/auth');
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} = require('../controllers/wishlistController');

// Wishlist isn't given its own table in Section 7 — the doc only defines
// it as a field on User (Section 5.2) and mentions it under Customer-
// Facing Features (Section 10). Mounted at /api/users/wishlist so it sits
// next to future user-profile routes rather than overloading /api/auth.
const router = express.Router();

router.use(protect);

router.get('/', getWishlist);
router.post('/:productId', addToWishlist);
router.delete('/:productId', removeFromWishlist);

module.exports = router;

// Mount in server.js:
//   app.use('/api/users/wishlist', require('./routes/wishlistRoutes'));
