import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { adminGetAllUsersController } from "@/app/controllers/userController";

export async function GET(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;
  return adminGetAllUsersController(new URL(req.url).searchParams);
}
