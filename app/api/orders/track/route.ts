import "@/app/models/User"; // Mongoose populate fix
import { NextRequest } from "next/server";
import { trackOrderController } from "@/app/controllers/orderController";
import { handleOptions } from "@/app/lib/cors";

export async function GET(req: NextRequest) {
  const trackingNumber = req.nextUrl.searchParams.get("number") || "";
  if (!trackingNumber) {
    const { errorResponse } = await import("@/app/middleware/response");
    return errorResponse("Tracking number required", 400);
  }
  return trackOrderController(trackingNumber);
}

