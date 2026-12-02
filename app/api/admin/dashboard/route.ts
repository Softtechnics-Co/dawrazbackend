import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { getDashboardStatsController } from "@/app/controllers/dashboardController";
import { handleOptions } from "@/app/lib/cors";

export async function GET(req: NextRequest) {
  const { error } = requireAdmin(req);
  if (error) return error;
  return getDashboardStatsController();
}

export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get('origin');
  return handleOptions(origin);
}
