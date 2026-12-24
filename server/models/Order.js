import mongoose from 'mongoose';
import { ORDER_STATUSES, PAYMENT_METHOD_VALUES } from '../../shared/catalog.js';

const { Schema } = mongoose;

const orderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    variantName: { type: String, default: null },
    brand: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    image: { type: String, default: null },
    art: { type: String, default: 'box' },
    colorway: { type: String, default: 'aurora' }
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    customer: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, required: true, trim: true },
      address: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      notes: { type: String, default: '', trim: true }
    },
    items: { type: [orderItemSchema], default: [] },
    subtotal: { type: Number, required: true, min: 0 },
    shipping: { type: Number, required: true, min: 0, default: 0 },
    discount: { type: Number, required: true, min: 0, default: 0 },
    total: { type: Number, required: true, min: 0 },
    coupon: { type: String, default: null },
    status: { type: String, enum: ORDER_STATUSES, default: 'pending', index: true },
    paymentMethod: { type: String, enum: PAYMENT_METHOD_VALUES, default: 'cash-on-delivery' },
    paymentStatus: { type: String, enum: ['unpaid', 'pending', 'paid', 'failed'], default: 'unpaid', index: true },
    paymentId: { type: String, default: null },
    paymentGateway: { type: String, default: null }
  },
  { timestamps: true }
);

orderSchema.pre('validate', function generateOrderNumber(next) {
  if (!this.orderNumber) {
    const timePart = Date.now().toString(36).toUpperCase();
    const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
    this.orderNumber = `HN-${timePart}-${randomPart}`;
  }
  next();
});

orderSchema.index({ createdAt: -1 });
orderSchema.index({ 'customer.email': 1 });

export default mongoose.model('Order', orderSchema);
