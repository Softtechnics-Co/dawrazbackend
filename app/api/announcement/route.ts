import { NextRequest } from "next/server";
import connectDB from "@/app/lib/db";
import Announcement from "@/app/models/Announcement-model";
import { successResponse, errorResponse } from "@/app/middleware/response";
import { requireAdmin } from "@/app/middleware/auth";

// GET - public
export async function GET() {
  try {
    await connectDB();
    let ann = await Announcement.findOne();
    if (!ann) ann = await Announcement.create({});
    return successResponse({ announcement: ann });
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}

// PUT - admin only
export async function PUT(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;
  try {
    await connectDB();
    const { text, isActive } = await req.json();
    let ann = await Announcement.findOne();
    if (!ann) ann = await Announcement.create({});
    if (text !== undefined)     ann.text     = text;
    if (isActive !== undefined) ann.isActive = isActive;
    await ann.save();
    return successResponse({ announcement: ann });
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}
