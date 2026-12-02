import { NextRequest } from "next/server";
import connectDB from "@/app/lib/db";
import SalePage from "@/app/models/SalePage";
import { successResponse, errorResponse } from "@/app/middleware/response";
import { requireAdmin } from "@/app/middleware/auth";

// GET - public
export async function GET() {
  try {
    await connectDB();
    let page = await SalePage.findOne();
    if (!page) page = await SalePage.create({});
    return successResponse({ salePage: page });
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
    const { heading, subheading, isActive } = await req.json();
    let page = await SalePage.findOne();
    if (!page) page = await SalePage.create({});
    if (heading !== undefined)    page.heading    = heading;
    if (subheading !== undefined) page.subheading = subheading;
    if (isActive !== undefined)   page.isActive   = isActive;
    await page.save();
    return successResponse({ salePage: page });
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}
