import mongoose, { Schema, Document } from "mongoose";

export interface IProductImage {
  url:      string;
  publicId: string;
}

export interface IProductSize {
  size:           string;
  price:          number;
  originalPrice?: number;
  stock:          number;
  sku?:           string;
}

export interface IProductColour {
  name:   string;
  image?: string;
  stock?: number;
}

export interface IProduct extends Document {
  name:           string;
  description:    string;
  price:          number;
  originalPrice?: number;
  images:         IProductImage[];
  category:       mongoose.Types.ObjectId;
  stock:          number;
  isActive:       boolean;
  isPopular:      boolean;
  isOnSale:       boolean;
  sizes:          IProductSize[];
  colours:        IProductColour[];
  sku?:           string;
  rating:         number;
  reviews:        number;
  createdAt:      Date;
}

const ProductSizeSchema = new Schema<IProductSize>(
  {
    size:          { type: String, required: true, trim: true },
    price:         { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0, default: 0 },
    stock:         { type: Number, default: 0, min: 0 },
    sku:           { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const ProductColourSchema = new Schema<IProductColour>(
  {
    name:  { type: String, required: true, trim: true },
    image: { type: String, default: "" },
    stock: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    name:          { type: String, required: true, trim: true },
    description:   { type: String, required: true },
    price:         { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    images:        [{ url: { type: String }, publicId: { type: String } }],
    category:      { type: Schema.Types.ObjectId, ref: "Category", required: true },
    stock:         { type: Number, required: true, default: 0, min: 0 },
    isActive:      { type: Boolean, default: true },
    isPopular:     { type: Boolean, default: false },
    isOnSale:      { type: Boolean, default: false },
    sizes:         [ProductSizeSchema],
    colours:       [ProductColourSchema],
    sku:           { type: String, trim: true },
    rating:        { type: Number, default: 0 },
    reviews:       { type: Number, default: 0 },
  },
  { timestamps: true }
);

ProductSchema.pre("save", function () {
  if (this.sizes && this.sizes.length > 0) {
    this.stock = this.sizes.reduce((sum, s) => sum + (s.stock || 0), 0);
    this.price = Math.min(...this.sizes.map((s) => s.price));
    const maxOrig = Math.max(...this.sizes.map((s) => s.originalPrice || 0));
    if (maxOrig > 0) this.originalPrice = maxOrig;
  }
});

ProductSchema.index({ isActive: 1, category: 1 });
ProductSchema.index({ isActive: 1, createdAt: -1 });
ProductSchema.index({ isActive: 1, price: 1 });
ProductSchema.index({ isActive: 1, isPopular: 1 });
ProductSchema.index({ isActive: 1, isOnSale: 1 });

export default mongoose.models.Product ||
  mongoose.model<IProduct>("Product", ProductSchema);