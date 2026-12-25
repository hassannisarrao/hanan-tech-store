import { Router } from 'express';
import bcrypt from 'bcryptjs';
import Admin from '../models/Admin.js';
import { adminOnly, signAdminToken } from '../middleware/auth.js';
import { authLimiter } from '../middleware/limiters.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError, validate } from '../utils/http.js';
import { loginSchema } from '../schemas.js';

const router = Router();

async function ensureInitialAdmin() {
  const existingCount = await Admin.countDocuments();
  if (existingCount > 0) return;

  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD;
  if (!envEmail || !envPassword || envPassword.length < 8) return;

  const passwordHash = await bcrypt.hash(envPassword, 12);
  await Admin.findOneAndUpdate(
    { email: envEmail },
    { $setOnInsert: { name: 'Hanan Owner', email: envEmail, passwordHash, role: 'owner' } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

router.post(
  '/login',
  authLimiter,
  asyncHandler(async (request, response) => {
    const { email, password } = validate(loginSchema, request.body);
    await ensureInitialAdmin();

    const admin = await Admin.findOne({ email });
    if (!admin || !(await admin.comparePassword(password))) {
      throw new ApiError(401, 'Invalid email or password');
    }
    response.json({
      token: signAdminToken(admin),
      admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role }
    });
  })
);

router.get('/me', adminOnly, (request, response) => {
  response.json({ admin: request.admin });
});

router.post('/logout', adminOnly, (request, response) => {
  response.json({ message: 'Signed out' });
});

export default router;
