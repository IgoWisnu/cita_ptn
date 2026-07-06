/**
 * Centralized error handling middleware.
 */
export function errorHandler(err, req, res, next) {
  const isProduction = process.env.NODE_ENV === 'production';
  
  console.error('❌ Error details:', {
    message: err.message,
    stack: !isProduction ? err.stack : undefined,
    name: err.name
  });

  // Handle Sequelize validation errors
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: err.errors.map(e => ({
        field: e.path,
        message: e.message
      }))
    });
  }

  // Handle other Sequelize database errors
  if (err.name.startsWith('Sequelize')) {
    return res.status(400).json({
      success: false,
      message: 'Database operation failed',
      error: !isProduction ? err.message : undefined
    });
  }

  // Handle custom status codes if set on error object
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    message,
    ...(isProduction ? {} : { stack: err.stack })
  });
}
