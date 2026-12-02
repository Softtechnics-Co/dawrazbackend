import { NextRequest } from "next/server";
import { verifyToken } from "@/app/lib/jwt";
import { errorResponse } from "@/app/middleware/response";
import { adminGetTestimonialsController } from "@/app/controllers/testimonialController";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const token = authHeader?.replace("Bearer ", "");
  if (!token) return errorResponse("Unauthorized", 401);

  try {
    verifyToken(token);
  } catch {
    return errorResponse("Unauthorized", 401);
  }

  return adminGetTestimonialsController();
}
