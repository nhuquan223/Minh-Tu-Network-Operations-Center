/**
 * Centralized error handling middleware.
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log full error for development debugging
  console.error('[Error Middleware]', err);

  // Catch Sequelize Unique Constraint Errors
  if (err.name === 'SequelizeUniqueConstraintError') {
    const message = err.errors.map(e => `${e.path} đã tồn tại trong hệ thống.`).join(', ');
    return res.status(400).json({
      success: false,
      message
    });
  }

  // Catch Sequelize Validation Errors
  if (err.name === 'SequelizeValidationError') {
    const message = err.errors.map(e => e.message).join(', ');
    return res.status(400).json({
      success: false,
      message
    });
  }

  // Default error response
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Đã xảy ra lỗi máy chủ nội bộ.';

  res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = errorHandler;
