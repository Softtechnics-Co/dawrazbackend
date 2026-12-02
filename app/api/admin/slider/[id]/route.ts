import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import {
  updateSliderController,
  deleteSliderController,
} from "@/app/controllers/sliderController";
import { handleOptions } from "@/app/lib/cors";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { error } = requireAdmin(req);
  if (error) return error;
  return updateSliderController(id, await req.json());
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { error } = requireAdmin(req);
  if (error) return error;
  return deleteSliderController(id);
}

export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get('origin');
  return handleOptions(origin);
}
