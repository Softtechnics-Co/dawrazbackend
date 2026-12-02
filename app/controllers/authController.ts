import connectDB from "@/app/lib/db";
import { signToken } from "@/app/lib/jwt";
import { handleError, successResponse, errorResponse } from "@/app/middleware/response";
import { validate } from "@/app/middleware/validate";
import User from "@/app/models/User";

export async function registerController(body: any) {
  try {
    const validationError = validate(body, {
      name:     { required: true, type: "string" },
      email:    { required: true, type: "string" },
      password: { required: true, type: "string", min: 6 },
    });
    if (validationError) return validationError;

    await connectDB();

    const existing = await User.findOne({ email: body.email.toLowerCase() });
    if (existing) return errorResponse("Email already registered", 400);

    const user = await User.create({
      name:     body.name,
      email:    body.email.toLowerCase(),
      password: body.password,
    });

    const token = signToken({ id: user._id, role: user.role, name: user.name });

    return successResponse({
      message: "Registered successfully",
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    }, 201);

  } catch (err) {
    return handleError(err);
  }
}

export async function loginController(body: any) {
  try {
    const validationError = validate(body, {
      email:    { required: true, type: "string" },
      password: { required: true, type: "string" },
    });
    if (validationError) return validationError;

    await connectDB();

    const user = await User.findOne({ email: body.email.toLowerCase() });
    if (!user) return errorResponse("Invalid email or password", 401);

    const match = await user.comparePassword(body.password);
    if (!match) return errorResponse("Invalid email or password", 401);

    const token = signToken({ id: user._id, role: user.role, name: user.name });

    return successResponse({
      message: "Login successful",
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });

  } catch (err) {
    return handleError(err);
  }
}

export async function getMeController(userId: string) {
  try {
    await connectDB();
    const user = await User.findById(userId).select("-password");
    if (!user) return errorResponse("User not found", 404);
    return successResponse({ user });
  } catch (err) {
    return handleError(err);
  }
}


export  async function changePasswordController(userId: string, body: any) {
  try {
    const validationError = validate(body, {
      currentPassword: { required: true, type: "string" },
      newPassword:     { required: true, type: "string", min: 6 },
    });
    if (validationError) return validationError;
    
    await connectDB();
    const user = await
      User
        .findById(userId)
        .select("+password");
    if (!user) return errorResponse("User not found", 404);

    const match = await user.comparePassword(body.currentPassword);
    if (!match) return errorResponse("Current password is incorrect", 401);
    
    user.password = body.newPassword;
    await user.save();
    return successResponse({ message: "Password changed successfully" });
  } catch (err) {
    return handleError(err);
  }
}

// ─── NEW: Change Email ─────────────────────────────────────────────────────────
// Security ke liye current password bhi maangte hain (jaise change-password mein hota hai)
export async function changeEmailController(userId: string, body: any) {
  try {
    const validationError = validate(body, {
      newEmail: { required: true, type: "string" },
      password: { required: true, type: "string" },
    });
    if (validationError) return validationError;

    const newEmail = String(body.newEmail).toLowerCase().trim();

    // Basic email format check (same pattern jo frontend pe use ho raha hai)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
      return errorResponse("Please enter a valid email address", 400);
    }

    await connectDB();

    const user = await User.findById(userId).select("+password");
    if (!user) return errorResponse("User not found", 404);

    const match = await user.comparePassword(body.password);
    if (!match) return errorResponse("Password is incorrect", 401);

    if (newEmail === user.email) {
      return errorResponse("This is already your current email", 400);
    }

    const existing = await User.findOne({ email: newEmail });
    if (existing) return errorResponse("This email is already in use", 400);

    user.email = newEmail;
    await user.save();

    const token = signToken({ id: user._id, role: user.role, name: user.name });

    return successResponse({
      message: "Email updated successfully",
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    return handleError(err);
  }
}