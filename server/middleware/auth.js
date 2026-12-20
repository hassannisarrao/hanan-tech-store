import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { ApiError } from '../utils/http.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new ApiError(500, 'JWT_SECRET is not configured');
  return secret;
}

export function signAdminToken(admin) {
  return jwt.sign(
    { id: String(admin._id), role: admin.role },
    getJwtSecret(),
    { expiresIn: '8h' }
  );
}

export const adminOnly = asyncHandler(async (request, response, next) => {
  const header = request.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new ApiError(401, 'Sign in to continue');

  const payload = jwt.verify(token, getJwtSecret());
  if (typeof payload === 'string' || !payload.id) {
    throw new ApiError(401, 'Invalid session');
  }

  const admin = await Admin.findById(payload.id).select('-passwordHash');
  if (!admin) throw new ApiError(401, 'Account not found');

  request.admin = admin;
  next();
});
