import { Router } from 'express';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get(
  '/stats',
  adminOnly,
  asyncHandler(async (request, response) => {
    const [
      totalProducts,
      lowStock,
      totalOrders,
      pendingOrders,
      revenueAggregate,
      inventoryAggregate,
      ordersByStatus,
      recentOrders
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ stock: { $lte: 5 } }),
      Order.countDocuments(),
      Order.countDocuments({ status: 'pending' }),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Product.aggregate([
        { $group: { _id: null, value: { $sum: { $multiply: ['$price', '$stock'] } } } }
      ]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.find().sort({ createdAt: -1 }).limit(5).lean()
    ]);

    response.json({
      stats: {
        totalProducts,
        lowStock,
        totalOrders,
        pendingOrders,
        revenue: revenueAggregate[0]?.total || 0,
        inventoryValue: inventoryAggregate[0]?.value || 0,
        ordersByStatus: Object.fromEntries(ordersByStatus.map((entry) => [entry._id, entry.count]))
      },
      recentOrders
    });
  })
);

export default router;
