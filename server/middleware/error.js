import mongoose from 'mongoose';
import { ApiError } from '../utils/http.js';

export function notFound(request, response, next) {
  next(new ApiError(404, 'API route not found'));
}

export function errorHandler(error, request, response, next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Something went wrong';
  let details = error.details;

  if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = 'Invalid data';
    details = Object.values(error.errors).map((item) => item.message);
  } else if (error instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = 'Invalid identifier';
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'A record with this value already exists';
    details = error.keyValue;
  } else if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Session expired. Please sign in again.';
  } else if (error.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Uploaded data is too large. Use an image smaller than 2MB.';
  } else if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON request body';
  }

  if (statusCode >= 500) console.error(error);

  response.status(statusCode).json({
    message,
    ...(details ? { details } : {}),
    ...(process.env.NODE_ENV !== 'production' ? { stack: error.stack } : {})
  });
}
