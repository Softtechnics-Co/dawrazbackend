import mongoose, { Schema, Document } from "mongoose";

export interface ISlider extends Document {
  image: {
    url:      string;
    publicId: string;
  };
  // ── Text fields (admin se manage honge) ──
  heading1:   string;   // Main badi heading  e.g. "Premium Bedding"
  heading2:   string;   // Sub heading        e.g. "Luxury Collection"
  heading3:   string;   // Small tag line     e.g. "Free delivery on orders above ₨5000"
  buttonText: string;   // CTA button label   e.g. "Shop Now"
  buttonLink: string;   // CTA button href    e.g. "/categories/winter"
  // ─────────────────────────────────────────
  isActive: boolean;
  order:    number;
  createdAt: Date;
}

const SliderSchema = new Schema<ISlider>(
  {
    image: {
      url:      { type: String, required: true },
      publicId: { type: String, required: true },
    },
    heading1:   { type: String, default: "" },
    heading2:   { type: String, default: "" },
    heading3:   { type: String, default: "" },
    buttonText: { type: String, default: "Shop Now" },
    buttonLink: { type: String, default: "/" },
    isActive:   { type: Boolean, default: true },
    order:      { type: Number,  default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Slider ||
  mongoose.model<ISlider>("Slider", SliderSchema);
