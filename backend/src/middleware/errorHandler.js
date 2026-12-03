export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = null;

  if (err.name === 'CastError') {
    statusCode = 404;
    message = `Resource not found with ID: ${err.value}`;
  }

  if (err.code === 11000) {
    statusCode = 409;
    if (err.keyPattern?.jobId && err.keyPattern?.candidateId) {
      message = 'You have already applied for this job. Duplicate applications are not allowed.';
    } else if (err.keyPattern?.email) {
      message = 'An account with this email address already exists.';
    } else if (err.keyPattern?.username) {
      message = 'This public profile username is already claimed.';
    } else {
      const field = Object.keys(err.keyValue || {})[0] || 'field';
      message = `Duplicate value entered for ${field}. It must be unique.`;
    }
  }

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed. Please verify submitted fields.';
    errors = Object.values(err.errors || {}).map((val) => val.message);
  }

  if (err.name === 'MulterError') {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'File size exceeds the 5 MB limit. Please upload a smaller PDF.';
    } else {
      message = `File upload error: ${err.message}`;
    }
  }

  if (err.message && err.message.includes('Only PDF documents')) {
    statusCode = 400;
  }

  if (statusCode >= 500) {
    console.error(`Error (${statusCode}) on ${req.method} ${req.originalUrl}:`, err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
  });
};
