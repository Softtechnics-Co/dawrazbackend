import mongoose, { Schema, Document } from "mongoose";

export interface ITestimonial extends Document {
  name:      string;
  phone:     string;
  rating:    number;
  comment:   string;
  hidden:    boolean;   // ← NEW
  order?:    mongoose.Types.ObjectId;
  createdAt: Date;
}

const TestimonialSchema = new Schema<ITestimonial>(
  {
    name:    { type: String, required: true, trim: true },
    phone:   { type: String, required: true, trim: true },
    rating:  { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: "", trim: true },
    hidden:  { type: Boolean, default: false },   // ← NEW
    order:   { type: Schema.Types.ObjectId, ref: "Order" },
  },
  { timestamps: true }
);

export default mongoose.models.Testimonial ||
  mongoose.model<ITestimonial>("Testimonial", TestimonialSchema);