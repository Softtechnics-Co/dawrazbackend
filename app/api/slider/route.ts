import { getActiveSlidersController } from "@/app/controllers/sliderController";

export async function GET() {
  return getActiveSlidersController();
}

