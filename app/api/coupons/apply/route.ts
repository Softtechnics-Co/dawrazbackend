import { NextRequest } from "next/server";
import { getUser } from "@/app/middleware/auth";
import { applyCouponController } from "@/app/controllers/couponController";

export async function POST(req: NextRequest) {
  const body   = await req.json();
  const user   = getUser(req);
  const userId = user ? user.id : body.guestId || 'guest';
  const { code, cartTotal } = body;
  if (!code || !cartTotal) return Response.json({ success: false, message: "code and cartTotal required" }, { status: 400 });
  return applyCouponController(code, userId, cartTotal);
}

