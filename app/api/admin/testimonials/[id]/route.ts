import { NextRequest, NextResponse } from "next/server";
import {
  adminDeleteTestimonialController,
  adminToggleTestimonialVisibilityController,
} from "@/app/controllers/testimonialController";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return await adminToggleTestimonialVisibilityController(id);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return await adminDeleteTestimonialController(id);
}