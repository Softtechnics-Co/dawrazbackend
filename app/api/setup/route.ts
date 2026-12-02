import { NextRequest } from "next/server";
import connectDB from "@/app/lib/db";
import User from "@/app/models/User";
import { successResponse, errorResponse } from "@/app/middleware/response";

// ONE-TIME SETUP — existing user ko admin banao
// Usage: POST http://localhost:3001/api/setup
// Body: { "email": "your@email.com", "secretKey": "dawraz-setup-2024" }

export async function POST(req: NextRequest) {
  try {
    const { email, secretKey } = await req.json();

    // Simple secret key check
    if (secretKey !== "dawraz-setup-2024") {
      return errorResponse("Invalid secret key", 403);
    }

    if (!email) return errorResponse("Email required", 400);

    await connectDB();

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return errorResponse(`User "${email}" nahi mila. Pehle register karo.`, 404);
    }

    user.role = "admin";
    await user.save();

    return successResponse({
      message: `✅ "${email}" ab admin hai!`,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });

  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}

