const express = require('express');
const router = express.Router();
const { getCoupons, createCoupon, deleteCoupon, applyCoupon } = require('../controllers/couponController');
const { protect, authorizeRoles } = require('../middleware/auth');

router.post('/apply', protect, applyCoupon);
router.route('/').get(protect, authorizeRoles('admin'), getCoupons).post(protect, authorizeRoles('admin'), createCoupon);
router.delete('/:id', protect, authorizeRoles('admin'), deleteCoupon);

module.exports = router;