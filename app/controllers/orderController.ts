import { handleError, successResponse, errorResponse } from "@/app/middleware/response";
import { validate } from "@/app/middleware/validate";
import Order from "@/app/models/Order";
import Cart from "@/app/models/Cart";
import Product from "@/app/models/Product";
import User from "@/app/models/User";
import Coupon from "@/app/models/Coupon";
import Area from "@/app/models/Area";
import { markCouponUsedController } from "@/app/controllers/couponController";
import connectDB from "@/app/lib/db";

const DEFAULT_DELIVERY_CHARGE = 300;

// ─── USER ─────────────────────────────────────────────────────────────────────

export async function placeOrderController(userId: string, body: any, isGuest = false) {
  try {
    const validationError = validate(body, {
      "shippingAddress.fullName": { required: true, type: "string" },
      "shippingAddress.phone":    {
        required: true,
        type: "string",
        pattern: /^(0|\+?92)3\d{2}-?\d{7}$/,
        message: "shippingAddress.phone must be a valid Pakistani phone number"
      },
      "shippingAddress.address":  { required: true, type: "string" },
      "shippingAddress.city":     { required: true, type: "string" },
    });
    if (validationError) return validationError;

    await connectDB();

    const cart = await Cart.findOne({ user: userId }).populate("items.product");
    if (!cart || cart.items.length === 0) return errorResponse("Cart is empty", 400);

    for (const item of cart.items as any[]) {
      if (!item.product || !item.product.isActive)
        return errorResponse(`Product "${item.product?.name}" is no longer available`, 400);
      if (item.product.stock < item.quantity)
        return errorResponse(`Only ${item.product.stock} units available for "${item.product.name}"`, 400);
    }

    const orderItems = [];
    for (const item of cart.items as any[]) {
      const sizeLabel = typeof item.size === 'object' ? item.size?.size : item.size;

      let itemSku = item.product.sku || undefined;
      if (sizeLabel && Array.isArray(item.product.sizes) && item.product.sizes.length > 0) {
        const matchedSize = item.product.sizes.find((s: any) => s.size === sizeLabel);
        if (matchedSize?.sku) itemSku = matchedSize.sku;
      }

      orderItems.push({
        product:  item.product._id,
        name:     item.product.name,
        quantity: item.quantity,
        price:    item.price,
        size:     sizeLabel,
        colour:   item.colour || undefined,
        image:    item.product.images?.[0]?.url || undefined,
        sku:      itemSku,
      });
      await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } });
    }

    // ── NEW: Area lookup — delivery charge admin ke area settings se aata hai ──
    let deliveryCharge = DEFAULT_DELIVERY_CHARGE;
    let areaId: any = null;
    let areaName = "";

    if (body.areaId) {
      const area = await Area.findById(body.areaId);
      if (area && area.isActive) {
        deliveryCharge = area.deliveryCharge;
        areaId = area._id;
        areaName = area.name;
      }
    }

    // ── coupon ko server-side validate + discount compute karo (trust client se nahi) ──
    let discount = 0;
    let couponCodeUsed = "";

    if (body.couponCode) {
      const code = String(body.couponCode).toUpperCase();
      const coupon = await Coupon.findOne({ code });

      if (
        coupon &&
        coupon.isActive &&
        new Date() <= coupon.expiresAt &&
        coupon.usedCount < coupon.maxUses &&
        !coupon.usedBy.includes(userId)
      ) {
        const meetsMinSpend = !coupon.minSpend || cart.totalAmount >= coupon.minSpend;
        if (meetsMinSpend) {
          discount = coupon.type === "percentage"
            ? Math.round((cart.totalAmount * coupon.discount) / 100)
            : coupon.discount;

          if (coupon.maxDiscount && coupon.maxDiscount > 0 && discount > coupon.maxDiscount) {
            discount = coupon.maxDiscount;
          }
          discount = Math.min(discount, cart.totalAmount);
          couponCodeUsed = coupon.code;
        }
      }
      // Agar coupon invalid/expired/already-used ho, silently discount=0 rehta hai
    }

    const orderData: any = {
      items:           orderItems,
      totalAmount:     cart.totalAmount - discount + deliveryCharge,
      discount,
      couponCode:      couponCodeUsed || undefined,
      shippingAddress: body.shippingAddress,
      area:            areaId || undefined,
      areaName:        areaName || undefined,
      deliveryCharge,
      paymentMethod:   body.paymentMethod || "cash_on_delivery",
    }
    if (!isGuest) orderData.user = userId

    const order = await Order.create(orderData);
    await Cart.findOneAndDelete({ user: userId });

    if (couponCodeUsed) {
      await markCouponUsedController(couponCodeUsed, userId);
    }

    const orderObj = order.toObject()
    return successResponse({
      message: "Order placed successfully",
      order: {
        ...orderObj,
        _id: order._id,
        trackingNumber: order.trackingNumber,
      }
    }, 201);
  } catch (err) {
    return handleError(err);
  }
}

export async function getUserOrdersController(userId: string, searchParams?: URLSearchParams) {
  try {
    await connectDB();
    const query: any = { user: userId };
    if (searchParams?.get("status")) query.status = searchParams.get("status");

    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .populate("items.product", "name images");

    return successResponse({ orders });
  } catch (err) {
    return handleError(err);
  }
}

export async function getOrderByIdController(userId: string, orderId: string, isAdmin = false) {
  try {
    await connectDB();
    const query: any = { _id: orderId };
    if (!isAdmin) query.user = userId;

    const order = await Order.findOne(query)
      .populate("user", "name email")
      .populate("items.product", "name images");

    if (!order) return errorResponse("Order not found", 404);
    return successResponse({ order });
  } catch (err) {
    return handleError(err);
  }
}

export async function trackOrderController(trackingNumber: string) {
  try {
    await connectDB();
    const order = await Order.findOne({ trackingNumber: trackingNumber.toUpperCase() })
      .populate("user", "name")
      .populate("items.product", "name images");

    if (!order) return errorResponse("Tracking number not found", 404);
    return successResponse({ order });
  } catch (err) {
    return handleError(err);
  }
}

export async function submitReviewController(userId: string, orderId: string, body: any) {
  try {
    await connectDB();
    const order = await Order.findOne({ _id: orderId, user: userId });
    if (!order) return errorResponse("Order not found", 404);
    if (order.status !== "delivered") return errorResponse("Review sirf delivered order pe de sakte hain", 400);
    if (order.review?.rating) return errorResponse("Aap pehle se review de chuke hain", 400);

    const { rating, comment } = body;
    if (!rating || rating < 1 || rating > 5) return errorResponse("Rating 1-5 ke darmiyan honi chahiye", 400);

    order.review = { rating: Number(rating), comment: comment || "", reviewedAt: new Date() };
    await order.save();
    return successResponse({ message: "Review save ho gaya", order });
  } catch (err) {
    return handleError(err);
  }
}

export async function cancelOrderController(userId: string, orderId: string) {
  try {
    await connectDB();
    const order = await Order.findOne({ _id: orderId, user: userId });
    if (!order) return errorResponse("Order not found", 404);
    if (!["pending", "confirmed"].includes(order.status))
      return errorResponse("Order is cancel nahi ho sakta is stage pe", 400);

    for (const item of order.items as any[]) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }
    order.status = "cancelled";
    await order.save();
    return successResponse({ message: "Order cancelled", order });
  } catch (err) {
    return handleError(err);
  }
}

// ─── ADMIN ────────────────────────────────────────────────────────────────────

export async function adminGetAllOrdersController(searchParams: URLSearchParams) {
  try {
    await connectDB();

    const status    = searchParams.get("status") || "";
    const search    = searchParams.get("search") || "";
    const page      = parseInt(searchParams.get("page")  || "1");
    const limit     = parseInt(searchParams.get("limit") || "20");

    const query: any = {};
    if (status) query.status = status;

    const total  = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", "name email");

    const filtered = search
      ? orders.filter((o: any) =>
          o.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
          o.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
          o.shippingAddress?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
          o.shippingAddress?.phone?.includes(search) ||
          o.trackingNumber?.toLowerCase().includes(search.toLowerCase())
        )
      : orders;

    return successResponse({ orders: filtered, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    return handleError(err);
  }
}

export async function adminUpdateOrderStatusController(orderId: string, status: string) {
  try {
    const validStatuses = ["pending", "confirmed", "dispatched", "delivered", "cancelled"];
    if (!validStatuses.includes(status)) return errorResponse("Invalid status", 400);

    await connectDB();
    const order = await Order.findByIdAndUpdate(orderId, { status }, { new: true })
      .populate("user", "name email");

    if (!order) return errorResponse("Order not found", 404);
    return successResponse({ message: "Status update ho gaya", order });
  } catch (err) {
    return handleError(err);
  }
}

export async function adminDeleteOrderController(orderId: string) {
  try {
    await connectDB();
    const order = await Order.findByIdAndDelete(orderId);
    if (!order) return errorResponse("Order not found", 404);
    return successResponse({ message: "Order delete ho gaya" });
  } catch (err) {
    return handleError(err);
  }
}