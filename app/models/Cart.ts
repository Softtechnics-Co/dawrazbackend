// dawraz-collection/app/models/Cart.ts

import mongoose, { Schema, Document } from "mongoose";

export interface ICartItem {
  product:  mongoose.Types.ObjectId;
  quantity: number;
  price:    number;
  size?:    string;   // ✅ added
  colour?:  string;   // ✅ added
}

export interface ICart extends Document {
  user:        string;
  items:       ICartItem[];
  totalAmount: number;
  updatedAt:   Date;
}

const CartItemSchema = new Schema<ICartItem>({
  product:  { type: Schema.Types.ObjectId, ref: "Product", required: true },
  quantity: { type: Number, required: true, min: 1 },
  price:    { type: Number, required: true },
  size:     { type: String, default: null },   // ✅ added
  colour:   { type: String, default: null },   // ✅ added
});

const CartSchema = new Schema<ICart>(
  {
    user:        { type: String, required: true, unique: true },
    items:       [CartItemSchema],
    totalAmount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

CartSchema.pre("save", function () {
  this.totalAmount = this.items.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );
});

export default mongoose.models.Cart || mongoose.model<ICart>("Cart", CartSchema);