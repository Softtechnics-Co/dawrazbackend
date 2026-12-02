import { NextRequest } from "next/server";
import { getMeController } from "@/app/controllers/authController";
import { requireAuth } from "@/app/middleware/auth";

export async function GET(req: NextRequest) {
  const { user, error } = requireAuth(req);
  if (error) return error;
  return getMeController(user.id);
}