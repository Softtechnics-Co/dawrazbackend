import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import {
  adminGetAllSlidersController,
  createSliderController,
} from "@/app/controllers/sliderController";
import { handleOptions } from "@/app/lib/cors";

export async function GET(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;
  return adminGetAllSlidersController();
}

export async function POST(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;
  return createSliderController(await req.json());
}

export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get('origin');
  return handleOptions(origin);
}
