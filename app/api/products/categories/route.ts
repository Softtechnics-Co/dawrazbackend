import { getCategoriesController } from "@/app/controllers/productController";
export async function GET() {
  return getCategoriesController();
}

