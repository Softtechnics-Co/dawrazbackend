import "@/app/models/User";
import { NextRequest } from "next/server";
import { requireAuth } from "@/app/middleware/auth";
import { getOrderByIdController, cancelOrderController } from "@/app/controllers/orderController";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, error } = requireAuth(req);
  if (error) return error;
  return getOrderByIdController(user.id, id);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, error } = requireAuth(req);
  if (error) return error;
  return cancelOrderController(user.id, id);
}

