import mongoose from 'mongoose';
import { CATEGORY_VALUES, PRODUCT_ART_VALUES, TONE_VALUES, slugify } from '../../shared/catalog.js';

const { Schema } = mongoose;

const specSchema = new Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true }
  },
  { _id: false }
);

const variantSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    color: { type: String, default: '', trim: true, maxlength: 60 },
    size: { type: String, default: '', trim: true, maxlength: 60 },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 10, min: 0 },
    image: { type: String, default: null, trim: true }
  },
  { _id: false }
);

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    brand: { type: String, required: true, trim: true, maxlength: 60 },
    category: { type: String, required: true, enum: CATEGORY_VALUES, index: true },
    image: { type: String, default: null, trim: true },
    shortDescription: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    price: { type: Number, required: true, min: 0, index: true },
    oldPrice: { type: Number, default: null, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    rating: { type: Number, default: 4.7, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    tags: { type: [String], default: [] },
    specs: { type: [specSchema], default: [] },
    variants: { type: [variantSchema], default: [] },
    featured: { type: Boolean, default: false, index: true },
    isNewArrival: { type: Boolean, default: false, index: true },
    art: { type: String, enum: PRODUCT_ART_VALUES, default: 'box' },
    colorway: { type: String, enum: TONE_VALUES, default: 'aurora' },
    badge: { type: String, default: null, maxlength: 30 },
    warranty: { type: String, default: '1 year warranty', maxlength: 80 }
  },
  { timestamps: true }
);

productSchema.pre('validate', function generateSlug(next) {
  if (this.isNew || this.isModified('name') || !this.slug) {
    const base = slugify(this.name || '');
    this.slug = base || `product-${String(this._id).slice(-8)}`;
  }
  next();
});

productSchema.index({ category: 1, price: 1 });
productSchema.index({ featured: -1, rating: -1 });
productSchema.index({ isNewArrival: -1, createdAt: -1 });

export default mongoose.model('Product', productSchema);
