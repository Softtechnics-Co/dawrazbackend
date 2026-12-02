import { NextRequest } from "next/server";
import { getAddressesController, addAddressController } from "@/app/controllers/userController";
import { requireAuth } from "@/app/middleware/auth";

export async function GET(req: NextRequest) {
  const { user, error } = requireAuth(req);
  if (error) return error;
  return getAddressesController(user.id);
}

export async function POST(req: NextRequest) {
  const { user, error } = requireAuth(req);
  if (error) return error;
  const body = await req.json();
  return addAddressController(user.id, body);
}