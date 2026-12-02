import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IArea extends Document {
  name: string
  city: string
  deliveryCharge: number
  isActive: boolean
  order: number
  createdAt: Date
  updatedAt: Date
}

const areaSchema = new Schema<IArea>(
  {
    name: {
      type: String,
      required: [true, 'Area name is required'],
      trim: true,
      unique: true,
    },
    city: {
      type: String,
      trim: true,
      default: 'Karachi',
    },
    deliveryCharge: {
      type: Number,
      required: [true, 'Delivery charge is required'],
      min: [0, 'Delivery charge cannot be negative'],
      default: 300,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
)

areaSchema.index({ isActive: 1, order: 1 })

const Area: Model<IArea> = mongoose.models.Area || mongoose.model<IArea>('Area', areaSchema)

export default Area