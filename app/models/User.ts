import mongoose, { Schema, Document } from "mongoose";
import bcrypt from "bcryptjs";

export interface IAddress {
  _id?: mongoose.Types.ObjectId;
  label: string;
  fullName: string;
  phone: string;
  alternatePhone?: string;
  address: string;
  city: string;
  postalCode?: string;
  isDefault: boolean;
}

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: "user" | "admin";
  addresses: IAddress[];
  createdAt: Date;
  comparePassword(password: string): Promise<boolean>;
}

const AddressSchema = new Schema<IAddress>({
  label:          { type: String, default: "Home", trim: true },
  fullName:       { type: String, required: true, trim: true },
  phone:          { type: String, required: true, trim: true },
  alternatePhone: { type: String, default: "", trim: true },
  address:        { type: String, required: true, trim: true },
  city:           { type: String, required: true, trim: true, default: "Karachi" },
  postalCode:     { type: String, default: "", trim: true },
  isDefault:      { type: Boolean, default: false },
});

const UserSchema = new Schema<IUser>(
  {
    name:      { type: String, required: true, trim: true },
    email:     { type: String, required: true, unique: true, lowercase: true },
    password:  { type: String, required: true },
    role:      { type: String, enum: ["user", "admin"], default: "user" },
    addresses: { type: [AddressSchema], default: [] },
  },
  { timestamps: true }
);

UserSchema.pre<IUser>("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

UserSchema.methods.comparePassword = async function (password: string) {
  return bcrypt.compare(password, this.password);
};

export default mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
