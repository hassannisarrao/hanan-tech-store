import mongoose from 'mongoose';

const { Schema } = mongoose;

const inquirySchema = new Schema(
  {
    type: { type: String, enum: ['contact', 'newsletter'], required: true, index: true },
    name: { type: String, trim: true, default: null },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: null },
    message: { type: String, trim: true, default: null }
  },
  { timestamps: true }
);

inquirySchema.index({ type: 1, email: 1, createdAt: -1 });

export default mongoose.model('Inquiry', inquirySchema);
