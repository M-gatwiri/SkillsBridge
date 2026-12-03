const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Handle invalid MongoDB document IDs
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource ID';
  }

  // Handle duplicate MongoDB records
  if (err.code === 11000) {
    statusCode = 409;
    message = 'A record with this value already exists';
  }

  // Handle invalid request data
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((error) => error.message)
      .join(', ');
  }

  res.status(statusCode).json({
    success: false,
    status: statusCode >= 500 ? 'error' : 'fail',
    message:
      process.env.NODE_ENV === 'production' && statusCode >= 500
        ? 'Internal server error'
        : message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
