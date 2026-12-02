import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { adminGetAllProductsController, createProductController } from "@/app/controllers/productController";
import { handleOptions } from "@/app/lib/cors";

export async function GET(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;
  return adminGetAllProductsController(new URL(req.url).searchParams);
}

export async function POST(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;
  return createProductController(await req.json());
}

export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get('origin');
  return handleOptions(origin);
}
