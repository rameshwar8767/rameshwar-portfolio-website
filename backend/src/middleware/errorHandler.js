import { config } from '../config/env.js';

export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || (res.statusCode !== 200 ? res.statusCode : 500);
  if (err.name === 'ValidationError' || err.name === 'CastError' || err.name === 'MulterError') {
    statusCode = 400;
  } else if (err.code === 11000) {
    statusCode = 409;
  }

  const response = {
    success: false,
    error: err.message || 'Internal Server Error'
  };

  // Only expose stack trace in non-production environments
  if (!config.isProduction) {
    response.stack = err.stack;
  }

  console.error(`[Error] ${req.method} ${req.originalUrl} - ${err.message}`);

  res.status(statusCode).json(response);
};

export const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.originalUrl}`
  });
};
