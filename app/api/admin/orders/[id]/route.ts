import "@/app/models/User";
import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { adminDeleteOrderController, adminUpdateOrderStatusController, getOrderByIdController } from "@/app/controllers/orderController";
import { handleOptions } from "@/app/lib/cors";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error } = requireAdmin(req);
  if (error) return error;
  return getOrderByIdController("", id, true);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error } = requireAdmin(req);
  if (error) return error;
  const { status } = await req.json();
  return adminUpdateOrderStatusController(id, status);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error } = requireAdmin(req);  
  if (error) return error;
  return adminDeleteOrderController(id);
}

export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get('origin');
  return handleOptions(origin);
}
