import mongoose, { Schema, Document } from "mongoose";

export interface IAnnouncement extends Document {
  text: string;
  isActive: boolean;
}

const AnnouncementSchema = new Schema<IAnnouncement>(
  {
    text:     { type: String,  },
    isActive: { type: Boolean, default: true }, 
  },
  { timestamps: true }
);

export default mongoose.models.Announcement || mongoose.model<IAnnouncement>("Announcement", AnnouncementSchema);