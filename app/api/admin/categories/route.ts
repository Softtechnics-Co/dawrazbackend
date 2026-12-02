import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { adminGetAllCategoriesController, createCategoryController } from "@/app/controllers/categoryController";
import { handleOptions } from "@/app/lib/cors";

export async function GET(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;
  return adminGetAllCategoriesController();
}

export async function POST(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;
  return createCategoryController(await req.json());
}

export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get('origin');
  return handleOptions(origin);
}
