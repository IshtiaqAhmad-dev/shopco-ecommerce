const express = require('express');
const { protect } = require('../middleware/auth'); // assumed from Section 8.1 (Phase 1)
const {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
  mergeGuestCart,
} = require('../controllers/cartController');

// Section 7.4 — Cart Routes (/api/cart). Every route is Private: a cart
// only makes sense scoped to a logged-in user, so `protect` guards the
// whole router — no authorizeRoles needed since any authenticated user
// owns exactly one cart.
const router = express.Router();

router.use(protect);

router.get('/', getCart);
router.post('/add', addItem);
router.put('/update', updateItem);
router.delete('/remove/:productId', removeItem);
router.delete('/clear', clearCart);
router.post('/merge', mergeGuestCart); // guest -> DB cart merge on login (Section 10)

module.exports = router;

// Mount in server.js alongside the other Section 7 routers:
//   app.use('/api/cart', require('./routes/cartRoutes'));
