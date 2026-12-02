import { handleError, successResponse, errorResponse } from "@/app/middleware/response";
import User from "@/app/models/User";
import Order from "@/app/models/Order";
import connectDB from "@/app/lib/db";

// GET profile (logged in user)
export async function getProfileController(userId: string) {
  try {
    await connectDB();
    const user = await User.findById(userId).select("-password");
    if (!user) return errorResponse("User not found", 404);
    return successResponse({ user });
  } catch (err) {
    return handleError(err);
  }
}

// UPDATE profile
export async function updateProfileController(userId: string, body: any) {
  try {
    await connectDB();
    const allowed: any = {};
    if (body.name)  allowed.name  = body.name;
    if (body.email) allowed.email = body.email.toLowerCase();

    const user = await User.findByIdAndUpdate(userId, allowed, {
      new: true, runValidators: true,
    }).select("-password");

    if (!user) return errorResponse("User not found", 404);
    return successResponse({ message: "Profile updated", user });
  } catch (err) {
    return handleError(err);
  }
}

// CHANGE password
export async function changePasswordController(userId: string, body: any) {
  try {
    const { oldPassword, newPassword } = body;
    if (!oldPassword || !newPassword)
      return errorResponse("oldPassword and newPassword are required", 400);
    if (newPassword.length < 6)
      return errorResponse("New password must be at least 6 characters", 400);

    await connectDB();
    const user = await User.findById(userId);
    if (!user) return errorResponse("User not found", 404);

    const match = await user.comparePassword(oldPassword);
    if (!match) return errorResponse("Incorrect current password", 401);

    user.password = newPassword;
    await user.save();

    return successResponse({ message: "Password changed successfully" });
  } catch (err) {
    return handleError(err);
  }
}

// ─── ADDRESS BOOK ──────────────────────────────────────────────────────────────

export async function getAddressesController(userId: string) {
  try {
    await connectDB();
    const user = await User.findById(userId).select("addresses");
    if (!user) return errorResponse("User not found", 404);
    return successResponse({ addresses: user.addresses });
  } catch (err) {
    return handleError(err);
  }
}

export async function addAddressController(userId: string, body: any) {
  try {
    if (!body.fullName || !body.phone || !body.address)
      return errorResponse("fullName, phone and address are required", 400);

    await connectDB();
    const user = await User.findById(userId);
    if (!user) return errorResponse("User not found", 404);

    // Pehla address by default default ban jaye
    const isDefault = body.isDefault || user.addresses.length === 0;
    if (isDefault) user.addresses.forEach((a: any) => (a.isDefault = false));

    user.addresses.push({
      label:          body.label || "Home",
      fullName:       body.fullName,
      phone:          body.phone,
      alternatePhone: body.alternatePhone || "",
      address:        body.address,
      city:           body.city || "Karachi",
      postalCode:     body.postalCode || "",
      isDefault,
    });
    await user.save();

    return successResponse({ message: "Address added", addresses: user.addresses }, 201);
  } catch (err) {
    return handleError(err);
  }
}

export async function updateAddressController(userId: string, addressId: string, body: any) {
  try {
    await connectDB();
    const user = await User.findById(userId);
    if (!user) return errorResponse("User not found", 404);

    const addr = (user.addresses as any).id(addressId);
    if (!addr) return errorResponse("Address not found", 404);

    if (body.isDefault) user.addresses.forEach((a: any) => (a.isDefault = false));

    if (body.label !== undefined)          addr.label = body.label;
    if (body.fullName !== undefined)       addr.fullName = body.fullName;
    if (body.phone !== undefined)          addr.phone = body.phone;
    if (body.alternatePhone !== undefined) addr.alternatePhone = body.alternatePhone;
    if (body.address !== undefined)        addr.address = body.address;
    if (body.city !== undefined)           addr.city = body.city;
    if (body.postalCode !== undefined)     addr.postalCode = body.postalCode;
    if (body.isDefault !== undefined)      addr.isDefault = body.isDefault;

    await user.save();
    return successResponse({ message: "Address updated", addresses: user.addresses });
  } catch (err) {
    return handleError(err);
  }
}

export async function deleteAddressController(userId: string, addressId: string) {
  try {
    await connectDB();
    const user = await User.findById(userId);
    if (!user) return errorResponse("User not found", 404);

    const addr = (user.addresses as any).id(addressId);
    if (!addr) return errorResponse("Address not found", 404);
    const wasDefault = addr.isDefault;

    (user.addresses as any).pull(addressId);
    if (wasDefault && user.addresses.length > 0) user.addresses[0].isDefault = true;

    await user.save();
    return successResponse({ message: "Address removed", addresses: user.addresses });
  } catch (err) {
    return handleError(err);
  }
}

export async function adminGetAllUsersController(searchParams: URLSearchParams) {
  try {
    await connectDB();
    const page  = parseInt(searchParams.get("page")  || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    const total = await User.countDocuments();
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return successResponse({ users, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    return handleError(err);
  }
}

export async function adminGetUserDetailController(userId: string) {
  try {
    await connectDB();
    const user = await User.findById(userId).select("-password");
    if (!user) return errorResponse("User not found", 404);

    const orders = await Order.find({ user: userId }).sort({ createdAt: -1 });
    return successResponse({ user, orders, totalOrders: orders.length });
  } catch (err) {
    return handleError(err);
  }
}

export async function adminDeleteUserController(userId: string) {
  try {
    await connectDB();
    const user = await User.findByIdAndDelete(userId);
    if (!user) return errorResponse("User not found", 404);
    return successResponse({ message: "User deleted" });
  } catch (err) {
    return handleError(err);
  }
}