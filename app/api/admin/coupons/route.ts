import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import {
  adminGetCouponsController,
  adminCreateCouponController,
  getUserCouponsController,
} from "@/app/controllers/couponController";
import { handleOptions } from "@/app/lib/cors";

export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get("userId");


  if (userId) {
    return getUserCouponsController(userId);
  }

  // Ye sirf admin panel se hit hoga (userId query ke bina)
  const { error } = requireAdmin(req);
  if (error) return error;
  return adminGetCouponsController();
}

export async function POST(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;
  return adminCreateCouponController(await req.json());
}

export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get('origin');
  return handleOptions(origin);
}