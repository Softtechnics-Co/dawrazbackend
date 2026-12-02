import mongoose, { Schema, Document } from "mongoose";

export interface ICategory extends Document {
  name:           string;
  slug:           string;
  image: { url: string; publicId: string; } | null;
  parentCategory: mongoose.Types.ObjectId | null;
  isActive:       boolean;
  order:          number;  
  createdAt:      Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    name:     { type: String, required: true, trim: true, unique: true },
    slug:     { type: String, required: true, trim: true, unique: true, lowercase: true },
    image: {
      url:      { type: String },
      publicId: { type: String },
    },
    parentCategory: {
      type:    Schema.Types.ObjectId,
      ref:     "Category",
      default: null,
    },
    isActive: { type: Boolean, default: true },
    order:    { type: Number, default: 0 },
  },
  { timestamps: true }
);

CategorySchema.pre("save", function () {
  if (this.isModified("name")) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]/g, "");
  }
});


CategorySchema.index({ parentCategory: 1, isActive: 1 });

export default mongoose.models.Category || mongoose.model<ICategory>("Category", CategorySchema);