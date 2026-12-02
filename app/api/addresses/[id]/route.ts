import { NextRequest } from "next/server";
import { updateAddressController, deleteAddressController } from "@/app/controllers/userController";
import { requireAuth } from "@/app/middleware/auth";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = requireAuth(req);
  if (error) return error;
  const { id } = await params;
  const body = await req.json();
  return updateAddressController(user.id, id, body);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = requireAuth(req);
  if (error) return error;
  const { id } = await params;
  return deleteAddressController(user.id, id);
}