import mongoose, { Schema, Document } from "mongoose";

// Singleton — Sale page ka admin-editable content (heading text)
export interface ISalePage extends Document {
  heading:    string;   // Centered heading, e.g. "Mega Sale"
  subheading: string;   // Optional line under heading, e.g. "Up to 50% off"
  isActive:   boolean;
}

const SalePageSchema = new Schema<ISalePage>(
  {
    heading:    { type: String, default: "Sale" },
    subheading: { type: String, default: "" },
    isActive:   { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.SalePage ||
  mongoose.model<ISalePage>("SalePage", SalePageSchema);
