import { NextRequest } from "next/server";
import { requireAuth, getUser } from "@/app/middleware/auth";
import { updateCartItemController, removeFromCartController } from "@/app/controllers/cartController";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  const user = getUser(req);
  const body = await req.json();

  if (user) {
    return updateCartItemController(user.id, productId, body.quantity);
  } else {
    const guestId = body.guestId
    if (!guestId) return Response.json({ success: false, message: "Guest ID required" }, { status: 400 })
    return updateCartItemController(`GUEST_${guestId}`, productId, body.quantity);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  const user    = getUser(req);
  const guestId = req.nextUrl.searchParams.get('guestId')

  if (user) {
    return removeFromCartController(user.id, productId);
  } else if (guestId) {
    return removeFromCartController(guestId, productId);
  } else {
    return Response.json({ success: false, message: "Guest ID required" }, { status: 400 })
  }
}

