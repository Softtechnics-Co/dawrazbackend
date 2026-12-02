import { NextRequest } from "next/server";
import { submitReviewController } from "@/app/controllers/orderController";
import { getUserId } from "@/app/middleware/auth";
import { handleOptions } from "@/app/lib/cors";

export async function POST(req: NextRequest) {
  const userId = await getUserId(req);
  if (!userId) {
    const { errorResponse } = await import("@/app/middleware/response");
    return errorResponse("Unauthorized", 401);
  }
  const body = await req.json();
  const { orderId } = body;
  return submitReviewController(userId, orderId, body || null);
}

