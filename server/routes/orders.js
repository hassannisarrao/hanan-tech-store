import { Router } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import {
  COUPONS,
  SHIPPING_FEE,
  SHIPPING_FREE_THRESHOLD
} from '../../shared/catalog.js';
import { adminOnly } from '../middleware/auth.js';
import { orderLimiter } from '../middleware/limiters.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError, escapeRegex, validate } from '../utils/http.js';
import { orderCreateSchema, orderQuerySchema, statusSchema } from '../schemas.js';

const router = Router();

router.post(
  '/',
  orderLimiter,
  asyncHandler(async (request, response) => {
    const payload = validate(orderCreateSchema, request.body);

    const requested = new Map();
    const productTotals = new Map();
    for (const line of payload.items) {
      const variantName = line.variantName ? line.variantName.trim() : null;
      const lineKey = `${line.productId}::${variantName || ''}`;
      const existing = requested.get(lineKey) || { productId: line.productId, variantName, quantity: 0 };
      const nextQuantity = existing.quantity + line.quantity;
      if (nextQuantity > 20) throw new ApiError(400, 'Maximum 20 units of one product per order');
      requested.set(lineKey, { ...existing, quantity: nextQuantity });

      const productSum = (productTotals.get(line.productId) || 0) + line.quantity;
      if (productSum > 20) throw new ApiError(400, 'Maximum 20 units of one product per order');
      productTotals.set(line.productId, productSum);
    }

    const productIds = [...productTotals.keys()];
    const products = await Product.find({ _id: { $in: productIds } }).lean();
    if (products.length !== productIds.length) {
      throw new ApiError(400, 'One or more products could not be found');
    }

    const productMap = new Map(products.map((product) => [String(product._id), product]));
    const orderItems = [];
    let subtotal = 0;

    for (const { productId, variantName, quantity } of requested.values()) {
      const product = productMap.get(productId);
      if (!product) throw new ApiError(400, 'One or more products could not be found');

      let matchedVariant = null;
      if (variantName && Array.isArray(product.variants) && product.variants.length > 0) {
        matchedVariant = product.variants.find((v) => v.name === variantName);
        if (!matchedVariant) {
          throw new ApiError(400, `Selected option "${variantName}" for ${product.name} is no longer available`);
        }
      }

      const unitPrice = matchedVariant ? matchedVariant.price : product.price;
      const availableStock = matchedVariant ? matchedVariant.stock : product.stock;

      if (availableStock < quantity) {
        throw new ApiError(
          409,
          `${product.name}${matchedVariant ? ` (${matchedVariant.name})` : ''} has only ${availableStock} left in stock`
        );
      }

      subtotal += unitPrice * quantity;
      orderItems.push({
        product: product._id,
        name: product.name,
        variantName: matchedVariant ? matchedVariant.name : null,
        brand: product.brand,
        price: unitPrice,
        quantity,
        image: matchedVariant?.image || product.image || null,
        art: product.art,
        colorway: product.colorway
      });
    }

    const coupon = payload.coupon ? COUPONS[payload.coupon] : null;
    if (payload.coupon && !coupon) throw new ApiError(400, 'Invalid coupon code');

    const discount = coupon ? Math.round((subtotal * coupon.percent) / 100) : 0;
    const shipping = subtotal >= SHIPPING_FREE_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = Math.max(0, subtotal - discount + shipping);

    const order = await Order.create({
      customer: payload.customer,
      items: orderItems,
      subtotal,
      shipping,
      discount,
      total,
      coupon: coupon ? coupon.code : null,
      paymentMethod: payload.paymentMethod,
      status: 'pending'
    });

    const decremented = [];
    try {
      for (const item of orderItems) {
        const result = item.variantName
          ? await Product.updateOne(
              {
                _id: item.product,
                variants: { $elemMatch: { name: item.variantName, stock: { $gte: item.quantity } } }
              },
              { $inc: { 'variants.$.stock': -item.quantity } }
            )
          : await Product.updateOne(
              { _id: item.product, stock: { $gte: item.quantity } },
              { $inc: { stock: -item.quantity } }
            );

        if (result.modifiedCount !== 1) {
          throw new ApiError(409, `${item.name} just sold out. Please try again.`);
        }
        decremented.push(item);
      }
    } catch (error) {
      await Promise.all(
        decremented.map((item) =>
          item.variantName
            ? Product.updateOne(
                { _id: item.product, 'variants.name': item.variantName },
                { $inc: { 'variants.$.stock': item.quantity } }
              )
            : Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } })
        )
      );
      await Order.deleteOne({ _id: order._id });
      throw error;
    }

    response.status(201).json({ message: 'Order placed successfully', order });
  })
);

router.get(
  '/lookup/:orderNumber',
  asyncHandler(async (request, response) => {
    const order = await Order.findOne({ orderNumber: request.params.orderNumber }).lean();
    if (!order) throw new ApiError(404, 'Order not found');
    response.json({ order });
  })
);

router.get(
  '/',
  adminOnly,
  asyncHandler(async (request, response) => {
    const query = validate(orderQuerySchema, request.query);
    const filter = {};
    if (query.status) filter.status = query.status;
    if (query.q) {
      const pattern = new RegExp(escapeRegex(query.q), 'i');
      filter.$or = [
        { orderNumber: pattern },
        { 'customer.email': pattern },
        { 'customer.name': pattern }
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit).lean(),
      Order.countDocuments(filter)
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

router.patch(
  '/:id/status',
  adminOnly,
  asyncHandler(async (request, response) => {
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw new ApiError(400, 'Invalid order id');
    }
    const { status } = validate(statusSchema, request.body);
    const existing = await Order.findById(request.params.id);
    if (!existing) throw new ApiError(404, 'Order not found');

    if (existing.status === status) {
      return response.json({ message: 'Order status updated', order: existing });
    }

    const wasCancelled = existing.status === 'cancelled';
    const willCancel = status === 'cancelled';

    if (!wasCancelled && willCancel) {
      const updated = await Order.findOneAndUpdate(
        { _id: existing._id, status: { $ne: 'cancelled' } },
        { $set: { status: 'cancelled' } },
        { new: true }
      );
      if (!updated) {
        const current = await Order.findById(existing._id);
        return response.json({ message: 'Order status updated', order: current });
      }
      await Promise.all(
        updated.items.map((item) =>
          item.variantName
            ? Product.updateOne(
                { _id: item.product, 'variants.name': item.variantName },
                { $inc: { 'variants.$.stock': item.quantity } }
              )
            : Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } })
        )
      );
      return response.json({ message: 'Order status updated', order: updated });
    }

    if (wasCancelled && !willCancel) {
      const decremented = [];
      try {
        for (const item of existing.items) {
          const result = item.variantName
            ? await Product.updateOne(
                {
                  _id: item.product,
                  variants: { $elemMatch: { name: item.variantName, stock: { $gte: item.quantity } } }
                },
                { $inc: { 'variants.$.stock': -item.quantity } }
              )
            : await Product.updateOne(
                { _id: item.product, stock: { $gte: item.quantity } },
                { $inc: { stock: -item.quantity } }
              );
          if (result.modifiedCount !== 1) {
            throw new ApiError(409, `${item.name} does not have enough stock to reopen this order`);
          }
          decremented.push(item);
        }

        const updated = await Order.findOneAndUpdate(
          { _id: existing._id, status: 'cancelled' },
          { $set: { status } },
          { new: true }
        );
        if (!updated) {
          throw new ApiError(409, 'Order status changed concurrently. Please refresh and try again.');
        }
        return response.json({ message: 'Order status updated', order: updated });
      } catch (err) {
        await Promise.all(
          decremented.map((item) =>
            item.variantName
              ? Product.updateOne(
                  { _id: item.product, 'variants.name': item.variantName },
                  { $inc: { 'variants.$.stock': item.quantity } }
                )
              : Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } })
          )
        );
        throw err;
      }
    }

    const updated = await Order.findByIdAndUpdate(
      existing._id,
      { $set: { status } },
      { new: true }
    );
    response.json({ message: 'Order status updated', order: updated });
  })
);

export default router;
