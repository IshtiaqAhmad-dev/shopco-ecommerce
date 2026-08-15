const express = require('express');
const router = express.Router();

const { register, login, logout, getMe,refresh } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Section 7.1 — Auth Routes: /api/auth
router.post('/register', register); // Public
router.post('/login', login); // Public
router.post('/refresh', refresh);
router.post('/logout', protect, logout); // Private
router.get('/me', protect, getMe); // Private

// NOTE: forgot-password, reset-password, update-profile are part of
// Section 7.1 but out of scope for this Phase 1 pass — add them here
// when that increment is built.

module.exports = router;
