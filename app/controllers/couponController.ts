import { handleError, successResponse, errorResponse } from "@/app/middleware/response";
import Coupon from "@/app/models/Coupon";
import connectDB from "@/app/lib/db";

// ─── Apply coupon (cart page) ─────────────────────────────────────────────────
export async function applyCouponController(code: string, userId: string, cartTotal: number) {
  try {
    await connectDB();
    const coupon = await Coupon.findOne({ code: code.toUpperCase() });

    if (!coupon)                            return errorResponse("Invalid coupon code", 404);
    if (!coupon.isActive)                   return errorResponse("This coupon is no longer active", 400);
    if (new Date() > coupon.expiresAt)      return errorResponse("This coupon has expired", 400);
    if (coupon.usedCount >= coupon.maxUses) return errorResponse("Coupon usage limit reached", 400);
    if (coupon.usedBy.includes(userId))
      return errorResponse("You have already used this coupon", 400);

    // ← NEW: minimum spend check
    if (coupon.minSpend && cartTotal < coupon.minSpend)
      return errorResponse(`This coupon requires a minimum spend of ₨${coupon.minSpend}`, 400);

    let discount = coupon.type === 'percentage'
      ? Math.round((cartTotal * coupon.discount) / 100)
      : coupon.discount;

    // ← NEW: maximum discount cap
    if (coupon.maxDiscount && coupon.maxDiscount > 0 && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }

    const discountedTotal = Math.max(0, cartTotal - discount);

    return successResponse({
      coupon: {
        code: coupon.code, discount: coupon.discount, type: coupon.type,
        maxDiscount: coupon.maxDiscount, minSpend: coupon.minSpend,
      },
      discount,
      discountedTotal,
    });
  } catch (err) { return handleError(err); }
}

// ─── Get available coupons for a user ─────────────────────────────────────────
export async function getUserCouponsController(userId: string) {
  try {
    await connectDB();
    const now = new Date();

    const coupons = await Coupon.find({
      isActive:  true,
      expiresAt: { $gt: now },
      $expr:     { $lt: ["$usedCount", "$maxUses"] },
    })
      .select("code discount type maxDiscount minSpend usedBy maxUses usedCount expiresAt")
      .lean();

    const result = coupons.map(c => ({
      code:        c.code,
      discount:    c.discount,
      type:        c.type,
      maxDiscount: c.maxDiscount || 0,
      minSpend:    c.minSpend || 0,
      maxUses:     c.maxUses,
      usedCount:   c.usedCount,
      expiresAt:   c.expiresAt,
      alreadyUsed: (c.usedBy as string[]).includes(userId),
    }));

    return successResponse({ coupons: result });
  } catch (err) { return handleError(err); }
}

// ─── Mark coupon as used ───────────────────────────────────────────────────────
export async function markCouponUsedController(code: string, userId: string) {
  try {
    await connectDB();
    await Coupon.findOneAndUpdate(
      { code: code.toUpperCase() },
      { $inc: { usedCount: 1 }, $addToSet: { usedBy: userId } }
    );
  } catch (err) {
    console.error("markCouponUsed error:", err);
  }
}

// ─── Admin controllers ────────────────────────────────────────────────────────

export async function adminGetCouponsController() {
  try {
    await connectDB();
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    return successResponse({ coupons });
  } catch (err) { return handleError(err); }
}

export async function adminCreateCouponController(body: any) {
  try {
    await connectDB();
    const { code, discount, type, maxUses, expiresAt, maxDiscount, minSpend } = body;
    if (!code || !discount || !expiresAt)
      return errorResponse("code, discount, expiresAt required", 400);

    const existing = await Coupon.findOne({ code: code.toUpperCase() });
    if (existing) return errorResponse("Coupon code already exists", 400);

    const coupon = await Coupon.create({
      code:        code.toUpperCase(),
      discount:    Number(discount),
      type:        type || "percentage",
      maxUses:     Number(maxUses) || 1,
      expiresAt:   new Date(expiresAt),
      maxDiscount: Number(maxDiscount) || 0,
      minSpend:    Number(minSpend) || 0,
    });
    return successResponse({ message: "Coupon created", coupon }, 201);
  } catch (err) { return handleError(err); }
}

export async function adminUpdateCouponController(id: string, body: any) {
  try {
    await connectDB();
    const coupon = await Coupon.findByIdAndUpdate(id, body, { new: true });
    if (!coupon) return errorResponse("Coupon not found", 404);
    return successResponse({ message: "Coupon updated", coupon });
  } catch (err) { return handleError(err); }
}

export async function adminDeleteCouponController(id: string) {
  try {
    await connectDB();
    const coupon = await Coupon.findByIdAndDelete(id);
    if (!coupon) return errorResponse("Coupon not found", 404);
    return successResponse({ message: "Coupon deleted" });
  } catch (err) { return handleError(err); }
}