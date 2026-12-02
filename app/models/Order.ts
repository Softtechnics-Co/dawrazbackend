import mongoose, { Schema, Document } from "mongoose";

export interface IOrderItem {
  product: mongoose.Types.ObjectId;
  name: string;
  quantity: number;
  price: number;
  image?: string;
  size?: string;
  color?: string;
  colour?: string;
  sku?: string;
}

export interface IReview {
  rating: number;
  comment: string;
  reviewedAt: Date;
}

export interface IOrder extends Document {
  user?: mongoose.Types.ObjectId;
  items: IOrderItem[];
  totalAmount: number;
  discount: number;
  couponCode?: string;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  trackingNumber: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    alternatePhone?: string;
    address: string;
    city: string;
    postalCode: string;
  };
  area?: mongoose.Types.ObjectId;
  areaName?: string;
  deliveryCharge: number;
  paymentMethod: string;
  review?: IReview;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>({
  product:  { type: Schema.Types.ObjectId, ref: "Product" },
  name:     { type: String, required: true },
  quantity: { type: Number, required: true },
  price:    { type: Number, required: true },
  image:    { type: String, default: "" },
  size:     { type: String, default: "" },
  color:    { type: String, default: "" },
  colour:   { type: String, default: "" },
  sku:      { type: String, default: "" },
});

function generateTracking(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "DWZ-";
  for (let i = 0; i < 8; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

const OrderSchema = new Schema<IOrder>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: false, default: null },
    items: [OrderItemSchema],
    totalAmount: { type: Number, required: true },
    discount:    { type: Number, default: 0 },
    couponCode:  { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    trackingNumber: { type: String, unique: true, default: generateTracking },
    shippingAddress: {
      fullName:       { type: String, required: true },
      phone:          { type: String, required: true },
      alternatePhone: { type: String, default: "" },
      address:        { type: String, required: true },
      city:           { type: String, required: true },
      postalCode:     { type: String, default: "" },
    },

    area:           { type: Schema.Types.ObjectId, ref: "Area", required: false, default: null },
    areaName:       { type: String, default: "" },
    deliveryCharge: { type: Number, default: 300 },

    paymentMethod: { type: String, default: "cash_on_delivery" },
    review: {
      rating:     { type: Number, min: 1, max: 5 },
      comment:    { type: String },
      reviewedAt: { type: Date },
    },
  },
  { timestamps: true }
);

export default mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);