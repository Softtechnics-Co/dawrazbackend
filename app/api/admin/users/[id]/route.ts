import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { adminGetUserDetailController, adminDeleteUserController } from "@/app/controllers/userController";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error } = requireAdmin(req);
  if (error) return error;
  return adminGetUserDetailController(id);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error } = requireAdmin(req);
  if (error) return error;
  return adminDeleteUserController(id);
}
