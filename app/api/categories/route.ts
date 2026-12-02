import { getActiveCategoriesController } from "@/app/controllers/categoryController";
export async function GET() {
  return getActiveCategoriesController();
}

