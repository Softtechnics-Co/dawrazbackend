import { NextRequest } from "next/server";
import { getUser, requireAuth } from "@/app/middleware/auth";
import { placeOrderController, getUserOrdersController } from "@/app/controllers/orderController";

export async function POST(req: NextRequest) {
  const user = getUser(req)
  const body = await req.json()

  if (user) {
    return placeOrderController(user.id, body, false)
  } else {
    // Guest — guestId from body
    const guestId = body.guestId
    if (!guestId) return Response.json({ success: false, message: "Guest ID required" }, { status: 400 })
    return placeOrderController(guestId, body, true)
  }
}

export async function GET(req: NextRequest) {
  const { user, error } = requireAuth(req)
  if (error) return error
  return getUserOrdersController(user.id, new URLSearchParams(req.nextUrl.search))
}

