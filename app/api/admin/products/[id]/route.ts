import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { updateProductController, deleteProductController, getProductByIdController } from "@/app/controllers/productController";
import { handleOptions } from "@/app/lib/cors";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error } = requireAdmin(req);
  if (error) return error;
  return getProductByIdController(id);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error } = requireAdmin(req);
  if (error) return error;
  return updateProductController(id, await req.json());
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error } = requireAdmin(req);
  if (error) return error;
  return deleteProductController(id);
}

export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get('origin');
  return handleOptions(origin);
}
