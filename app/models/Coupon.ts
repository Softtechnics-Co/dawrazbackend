import mongoose, { Schema, Document } from "mongoose";

export interface ICoupon extends Document {
  code:        string;
  discount:    number;
  type:        'percentage' | 'fixed';
  maxDiscount?: number;
  minSpend?:    number;
  maxUses:     number;
  usedCount:   number;
  usedBy:      string[];
  expiresAt:   Date;
  isActive:    boolean;
  createdAt:   Date;
}

const CouponSchema = new Schema<ICoupon>(
  {
    code:        { type: String, required: true, unique: true, uppercase: true, trim: true },
    discount:    { type: Number, required: true, min: 0 },
    type:        { type: String, enum: ['percentage', 'fixed'], default: 'percentage' },
    maxDiscount: { type: Number, min: 0, default: 0 },
    minSpend:    { type: Number, min: 0, default: 0 },
    maxUses:     { type: Number, required: true, default: 1 },
    usedCount:   { type: Number, default: 0 },
    usedBy:      [{ type: String }],
    expiresAt:   { type: Date, required: true },
    isActive:    { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Coupon || mongoose.model<ICoupon>("Coupon", CouponSchema);