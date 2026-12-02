import { NextRequest } from "next/server";
import { getAllProductsController } from "@/app/controllers/productController";
export async function GET(req: NextRequest) {
  return getAllProductsController(new URL(req.url).searchParams);
}

