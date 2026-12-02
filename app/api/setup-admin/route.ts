import { NextRequest } from "next/server";
import connectDB from "@/app/lib/db";
import User from "@/app/models/User";
import { successResponse, errorResponse } from "@/app/middleware/response";

// POST: make a user admin
// Body: { "email": "your@email.com", "secretKey": "dawraz2024" }
export async function POST(req: NextRequest) {
  try {
    const { email, secretKey } = await req.json();
    if (secretKey !== "dawraz2024") return errorResponse("Wrong secret key", 403);
    await connectDB();
    if (!email) {
      const users = await User.find({}).select("name email role createdAt");
      return successResponse({ users });
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return errorResponse(`"${email}" not found in database`, 404);
    user.role = "admin";
    await user.save();
    return successResponse({ message: `✅ "${user.name}" (${user.email}) is now ADMIN!`, user: { name: user.name, email: user.email, role: user.role } });
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}

export async function GET() {
  try {
    await connectDB();
    const users = await User.find({}).select("name email role createdAt").sort({ createdAt: -1 });
    return successResponse({ total: users.length, users });
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}

