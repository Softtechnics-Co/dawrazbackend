import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/app/lib/jwt";

export interface AuthUser {
  id: string;
  name: string;
  role: "user" | "admin";
}

// Extract user from token (no error thrown)
export function getUser(req: NextRequest): AuthUser | null {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.split(" ")[1];
  return verifyToken(token) as AuthUser | null;
}

// Require logged in user
export function requireAuth(req: NextRequest): { user: AuthUser; error?: never } | { error: NextResponse; user?: never } {
  const user = getUser(req);
  if (!user) return { error: NextResponse.json({ success: false, message: "Unauthorized. Please login." }, { status: 401 }) };
  return { user };
}

// Require admin role
export function requireAdmin(req: NextRequest): { user: AuthUser; error?: never } | { error: NextResponse; user?: never } {
  const user = getUser(req);
  if (!user) return { error: NextResponse.json({ success: false, message: "Unauthorized. Please login." }, { status: 401 }) };
  if (user.role !== "admin") return { error: NextResponse.json({ success: false, message: "Forbidden. Admin access only." }, { status: 403 }) };
  return { user };
}

export async function getUserId(req: NextRequest): Promise<string | null> {
  const user = getUser(req);
  return user ? user.id : null;
}