const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * protect: verifies the JWT (from HTTP-only cookie or Authorization header),
 * attaches the authenticated user to req.user. Section 8.2 concept:
 *   protect -> verifies JWT, attaches req.user
 */
const protect = async (req, res, next) => {
  let token;

  // 1. Prefer HTTP-only cookie
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }
  // 2. Fallback: Authorization: Bearer <token> header
  else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided',
      statusCode: 401,
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, user no longer exists',
        statusCode: 401,
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, token failed or expired',
      statusCode: 401,
    });
  }
};

/**
 * authorizeRoles: restricts a route to specific roles.
 * Section 8.2 concept:
 *   authorizeRoles(...roles) -> checks req.user.role is in allowed list
 *
 * Usage: router.post('/', protect, authorizeRoles('admin'), createProduct)
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, no user on request',
        statusCode: 401,
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not permitted to access this resource`,
        statusCode: 403,
      });
    }

    next();
  };
};

module.exports = { protect, authorizeRoles };
