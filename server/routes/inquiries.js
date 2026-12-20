import { Router } from 'express';
import mongoose from 'mongoose';
import Inquiry from '../models/Inquiry.js';
import { adminOnly } from '../middleware/auth.js';
import { inquiryLimiter } from '../middleware/limiters.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError, validate } from '../utils/http.js';
import { inquirySchema } from '../schemas.js';

const router = Router();

router.post(
  '/',
  inquiryLimiter,
  asyncHandler(async (request, response) => {
    const data = validate(inquirySchema, request.body);

    let record;
    if (data.type === 'newsletter') {
      record = await Inquiry.findOneAndUpdate(
        { type: 'newsletter', email: data.email },
        {
          $setOnInsert: {
            type: 'newsletter',
            email: data.email,
            name: data.name || null,
            phone: data.phone || null,
            message: null
          }
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    } else {
      record = await Inquiry.create(data);
    }

    response.status(201).json({
      message: data.type === 'newsletter' ? 'You are on the list' : 'Message sent successfully',
      inquiry: record
    });
  })
);

router.get(
  '/',
  adminOnly,
  asyncHandler(async (request, response) => {
    const items = await Inquiry.find().sort({ createdAt: -1 }).limit(100).lean();
    response.json({ items });
  })
);

router.delete(
  '/:id',
  adminOnly,
  asyncHandler(async (request, response) => {
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw new ApiError(400, 'Invalid inquiry id');
    }
    const inquiry = await Inquiry.findByIdAndDelete(request.params.id);
    if (!inquiry) throw new ApiError(404, 'Message not found');
    response.json({ message: 'Message deleted' });
  })
);

export default router;
