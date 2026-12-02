import { NextRequest } from "next/server";
import { loginController } from "@/app/controllers/authController";

export async function POST(req: NextRequest) {
  const body = await req.json();
  return loginController(body);
}