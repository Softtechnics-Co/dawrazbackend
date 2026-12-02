import { NextRequest } from "next/server";
import { getProductByIdController } from "@/app/controllers/productController";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return getProductByIdController(id);
}

