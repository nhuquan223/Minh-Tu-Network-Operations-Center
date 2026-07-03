const jwt = require('jsonwebtoken');
const { User } = require('../models');

/**
 * Authenticates the JWT token from the request header and binds the user object to req.user.
 */
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extract token from bearer string
      token = req.headers.authorization.split(' ')[1];

      // Decode and verify the token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find user and attach to request
      req.user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['passwordHash'] }
      });

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Không tìm thấy người dùng, xác thực thất bại.'
        });
      }

      return next();
    } catch (error) {
      console.error('Xác thực JWT thất bại:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Không được cấp quyền, token không hợp lệ hoặc đã hết hạn.'
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Không được cấp quyền, không tìm thấy token trong header.'
    });
  }
};

/**
 * Limits access to specific roles (e.g. 'Student', 'Teacher', 'Admin').
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Quyền truy cập bị từ chối: vai trò của bạn không được phép thực hiện hành động này.`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
