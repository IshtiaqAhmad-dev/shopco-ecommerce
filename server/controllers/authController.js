const User = require('../models/User');
const jwt = require('jsonwebtoken');
const {
  generateAccessToken,
  generateRefreshToken,
  setTokenCookie,
} = require('../utils/generateToken');

/**
 * @route   POST /api/auth/register
 * @access  Public
 * Create new user account
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required',
        statusCode: 400,
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters',
        statusCode: 400,
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists',
        statusCode: 400,
      });
    }

    // Password hashing happens automatically in User's pre('save') hook
    const user = await User.create({ name, email, password, phone });

    const accessToken = generateAccessToken(user._id);
    setTokenCookie(res, accessToken);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: {
        user: user.toSafeObject(),
        token: accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/login
 * @access  Public
 * Authenticate & return JWT
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
        statusCode: 400,
      });
    }

    // password has select:false on the schema, so explicitly request it
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        statusCode: 401,
      });
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    setTokenCookie(res, accessToken);

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      data: {
        user: user.toSafeObject(),
        token: accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/logout
 * @access  Private
 * Clear auth cookie/token
 */
const logout = async (req, res, next) => {
  try {
    // Must match the same secure/sameSite options used when the cookie was
    // set (see setTokenCookie in generateToken.js), otherwise the browser
    // won't recognize this as clearing the same cookie.
    const isProduction = process.env.COOKIE_SECURE === 'true';

    res.clearCookie('token', {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
    });

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/auth/me
 * @access  Private
 * Get logged-in user profile
 */
const getMe = async (req, res, next) => {
  try {
    // req.user is attached by the protect middleware
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        statusCode: 404,
      });
    }

    return res.status(200).json({
      success: true,
      data: { user: user.toSafeObject() },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/refresh
 * @access  Public (requires a valid refreshToken in the body)
 * Issue a new short-lived access token using a valid long-lived refresh
 * token, without forcing the user to log in again. Called automatically
 * by the frontend's axios interceptor whenever a request comes back 401.
 */
const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'No refresh token provided',
        statusCode: 401,
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token',
        statusCode: 401,
      });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists',
        statusCode: 401,
      });
    }

    const newAccessToken = generateAccessToken(user._id);
    setTokenCookie(res, newAccessToken);

    return res.status(200).json({
      success: true,
      data: { token: newAccessToken },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, logout, getMe, refresh };