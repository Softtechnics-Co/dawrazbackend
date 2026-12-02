import "@/app/models/User"; 
import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { adminGetAllOrdersController } from "@/app/controllers/orderController";
import { handleOptions } from "@/app/lib/cors";

export async function GET(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;
  return adminGetAllOrdersController(new URL(req.url).searchParams);
}

export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get('origin');
  return handleOptions(origin);
}
