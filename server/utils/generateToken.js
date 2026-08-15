const jwt = require('jsonwebtoken');

/**
 * Section 8.1: Access token (short-lived, ~15 min) + Refresh token
 * (long-lived, ~7 days) rotation pattern.
 */

const generateAccessToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
  });
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d',
  });
};

/**
 * Sets the access token as an HTTP-only cookie on the response.
 * HTTP-only cookies are safer than localStorage against XSS (Section 8.1).
 */
const setTokenCookie = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: 'strict',
    maxAge: 15 * 60 * 1000, // 15 minutes, matches access token expiry
  });
};

module.exports = { generateAccessToken, generateRefreshToken, setTokenCookie };
