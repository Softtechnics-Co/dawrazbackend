import { NextResponse } from "next/server";

export function errorResponse(message: string, status = 500) {
  return NextResponse.json({ success: false, message }, { status });
}

export function successResponse(data: object, status = 200) {
  return NextResponse.json({ success: true, ...data }, { status });
}

export function handleError(err: any) {
  console.error("[API Error]:", err);

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e: any) => e.message);
    return errorResponse(messages.join(", "), 400);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return errorResponse(`${field} already exists`, 400);
  }

  if (err.name === "CastError") {
    return errorResponse("Invalid ID format", 400);
  }

  return errorResponse(err.message || "Internal Server Error", 500);
}