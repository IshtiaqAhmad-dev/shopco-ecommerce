const express = require('express');
const router = express.Router();
const { protect, authorizeRoles } = require('../middleware/auth');
const {
  getStats,
  getRecentOrders,
  getLowStockProducts,
  getUsers,
  updateUserRole,
  toggleUserBlock,
  deleteUser,
} = require('../controllers/adminController');

// All routes below are admin-only
router.use(protect, authorizeRoles('admin'));

router.get('/stats', getStats);
router.get('/orders/recent', getRecentOrders);
router.get('/products/low-stock', getLowStockProducts);

router.get('/users', getUsers);
router.put('/users/:id/role', updateUserRole);
router.put('/users/:id/block', toggleUserBlock);
router.delete('/users/:id', deleteUser);

module.exports = router;
