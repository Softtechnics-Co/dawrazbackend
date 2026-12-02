import { NextRequest } from "next/server";
import { requireAuth } from "@/app/middleware/auth";
import { changeEmailController } from "@/app/controllers/authController";

export async function PUT(req: NextRequest) {
  const { user, error } = requireAuth(req);
  if (error) return error;
  const body = await req.json();
  return changeEmailController(user.id, body);
}