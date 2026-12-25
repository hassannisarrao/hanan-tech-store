import { Router } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { CATEGORIES, slugify } from '../../shared/catalog.js';
import { adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError, escapeRegex, validate } from '../utils/http.js';
import { productCreateSchema, productQuerySchema, productUpdateSchema } from '../schemas.js';

const router = Router();

const sortMap = {
  featured: { featured: -1, rating: -1, createdAt: -1 },
  newest: { createdAt: -1 },
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  rating: { rating: -1, reviewCount: -1 },
  name: { name: 1 }
};

router.get(
  '/',
  asyncHandler(async (request, response) => {
    const query = validate(productQuerySchema, request.query);
    const filter = {};

    if (query.category) filter.category = query.category;

    if (query.q) {
      const pattern = new RegExp(escapeRegex(query.q), 'i');
      filter.$or = [
        { name: pattern },
        { brand: pattern },
        { tags: pattern },
        { shortDescription: pattern }
      ];
    }

    const priceFilter = {};
    if (query.minPrice != null) priceFilter.$gte = query.minPrice;
    if (query.maxPrice != null) priceFilter.$lte = query.maxPrice;
    if (Object.keys(priceFilter).length) filter.price = priceFilter;

    if (query.featured) filter.featured = query.featured === 'true';
    if (query.isNewArrival) filter.isNewArrival = query.isNewArrival === 'true';

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      Product.find(filter).sort(sortMap[query.sort]).skip(skip).limit(query.limit).lean(),
      Product.countDocuments(filter)
    ]);

    response.json({
      items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        pages: Math.max(1, Math.ceil(total / query.limit))
      }
    });
  })
);

router.get(
  '/categories',
  asyncHandler(async (request, response) => {
    const grouped = await Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
    const counts = Object.fromEntries(grouped.map((entry) => [entry._id, entry.count]));
    response.json({
      items: CATEGORIES.map((category) => ({ ...category, count: counts[category.id] || 0 }))
    });
  })
);

router.get(
  '/:identifier',
  asyncHandler(async (request, response) => {
    const identifier = request.params.identifier;
    const filter = mongoose.isValidObjectId(identifier)
      ? { $or: [{ _id: identifier }, { slug: identifier }] }
      : { slug: identifier };
    const product = await Product.findOne(filter).lean();
    if (!product) throw new ApiError(404, 'Product not found');
    response.json({ item: product });
  })
);

router.post(
  '/',
  adminOnly,
  asyncHandler(async (request, response) => {
    const data = validate(productCreateSchema, request.body);
    const product = await Product.create(data);
    response.status(201).json({ message: 'Product created', item: product });
  })
);

router.put(
  '/:id',
  adminOnly,
  asyncHandler(async (request, response) => {
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw new ApiError(400, 'Invalid product id');
    }
    const data = validate(productUpdateSchema, request.body);
    const existing = await Product.findById(request.params.id);
    if (!existing) throw new ApiError(404, 'Product not found');

    const effectivePrice = data.price !== undefined ? data.price : existing.price;
    const effectiveOldPrice = data.oldPrice !== undefined ? data.oldPrice : existing.oldPrice;
    if (effectiveOldPrice != null && effectiveOldPrice <= effectivePrice) {
      throw new ApiError(400, 'Old price must be greater than the current price');
    }

    if (data.name) {
      data.slug = slugify(data.name) || `product-${String(existing._id).slice(-8)}`;
    }
    const product = await Product.findByIdAndUpdate(request.params.id, { $set: data }, {
      new: true,
      runValidators: true
    });
    response.json({ message: 'Product updated', item: product });
  })
);

router.delete(
  '/:id',
  adminOnly,
  asyncHandler(async (request, response) => {
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw new ApiError(400, 'Invalid product id');
    }
    const product = await Product.findByIdAndDelete(request.params.id);
    if (!product) throw new ApiError(404, 'Product not found');
    response.json({ message: 'Product deleted' });
  })
);

export default router;
