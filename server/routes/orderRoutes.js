const express = require('express');
const { protect, authorizeRoles } = require('../middleware/auth'); // assumed from Section 8.1/8.2 (Phase 1)
const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  markOrderPaid,
} = require('../controllers/orderController');

// Section 7.5 — Order Routes (/api/orders). Every route needs a logged-in
// user at minimum, so `protect` guards the whole router; the two
// Admin-only rows additionally check the role.
const router = express.Router();

router.use(protect);

// IMPORTANT: '/my-orders' must be registered before '/:id', or Express
// will match "my-orders" as an :id param on the route below it.
router.get('/my-orders', getMyOrders);
router.get('/', authorizeRoles('admin'), getAllOrders);
router.post('/', createOrder);
router.get('/:id', getOrderById);
router.put('/:id/status', authorizeRoles('admin'), updateOrderStatus);
router.put('/:id/pay', markOrderPaid);

module.exports = router;

// Mount in server.js:
//   app.use('/api/orders', require('./routes/orderRoutes'));
