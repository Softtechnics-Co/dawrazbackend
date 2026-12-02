import { NextRequest } from "next/server";
import { mergeGuestCartController } from "@/app/controllers/cartController";
import { requireAuth } from "@/app/middleware/auth";

export async function POST(req: NextRequest) {
  const { user, error } = requireAuth(req);
  if (error) return error;
  const { guestId } = await req.json();
  if (!guestId) return Response.json({ success: false, message: "guestId required" }, { status: 400 });
  return mergeGuestCartController(user.id, guestId);
}