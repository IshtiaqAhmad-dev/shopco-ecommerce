require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const cartRoutes = require('./routes/cartRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const couponRoutes = require('./routes/couponRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const { stripeWebhook } = require('./controllers/paymentController');

const app = express();
app.set('trust proxy', 1);

// Connect to MongoDB (Section 3.2 / 5)
connectDB();

// Core middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// Stripe webhook — MUST be registered BEFORE express.json(), because
// Stripe's signature verification needs the raw, unparsed request body.
// If express.json() runs first, req.body is already parsed and
// constructEvent() throws a signature-mismatch error.
app.post(
  '/api/payments/webhook',
  express.raw({ type: 'application/json' }),
  stripeWebhook
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


// Health check
app.get('/', (req, res) => {
  res.json({ success: true, message: 'E-Commerce API is running' });
});

// Section 7 — Mounted routes
app.use('/api/auth', authRoutes); // Phase 1 — implemented
app.use('/api/products', productRoutes); // placeholder
app.use('/api/categories', categoryRoutes); // placeholder
app.use('/api/cart', cartRoutes); // placeholder
app.use('/api/users/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes); // placeholder
app.use('/api/admin', adminRoutes); // placeholder
app.use('/api/coupons', couponRoutes);
app.use('/api/payments', paymentRoutes); // placeholder

// Section 6 — centralized error handling (must be last)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

module.exports = app;