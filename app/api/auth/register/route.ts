
import { NextRequest } from "next/server";
import { registerController } from "@/app/controllers/authController";

export async function POST(req: NextRequest) {
  const body = await req.json();
  return registerController(body);
}