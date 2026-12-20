import rateLimit from 'express-rate-limit';

const baseOptions = {
  windowMs: 15 * 60 * 1000,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again shortly.' }
};

export const apiLimiter = rateLimit({ ...baseOptions, limit: 600 });
export const authLimiter = rateLimit({ ...baseOptions, limit: 10, skipSuccessfulRequests: true });
export const orderLimiter = rateLimit({ ...baseOptions, limit: 20 });
export const inquiryLimiter = rateLimit({ ...baseOptions, limit: 15 });
