import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { reorderCategoriesController } from "@/app/controllers/categoryController";
import { handleOptions } from "@/app/lib/cors";

export async function PUT(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;
  return reorderCategoriesController(await req.json());
}

export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get('origin');
  return handleOptions(origin);
}
