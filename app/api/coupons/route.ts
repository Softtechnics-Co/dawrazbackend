import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { adminGetCouponsController, adminCreateCouponController } from "@/app/controllers/couponController";
import { handleOptions } from "@/app/lib/cors";

export async function GET(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;
  return adminGetCouponsController();
}

export async function POST(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;
  return adminCreateCouponController(await req.json());
}

