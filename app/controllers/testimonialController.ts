import { handleError, successResponse, errorResponse } from "@/app/middleware/response";
import Testimonial from "@/app/models/Testimonial";
import connectDB from "@/app/lib/db";

export async function submitTestimonialController(body: any) {
  try {
    await connectDB();
    const { name, phone, rating, comment, orderId } = body;

    if (!name || !name.trim())   return errorResponse("Name is required", 400);
    if (!phone || !phone.trim()) return errorResponse("Phone number is required", 400);
    if (!rating || rating < 1 || rating > 5)
      return errorResponse("Rating 1-5 ke darmiyan honi chahiye", 400);

    const testimonial = await Testimonial.create({
      name:    name.trim(),
      phone:   phone.trim(),
      rating:  Number(rating),
      comment: (comment || "").trim(),
      order:   orderId || undefined,
    });

    return successResponse({ message: "Shukriya! Aapka feedback mil gaya", testimonial }, 201);
  } catch (err) {
    return handleError(err);
  }
}

// ─── Public homepage ke liye — hidden testimonials kabhi nahi dikhte ─────────
export async function getTestimonialsController(searchParams: URLSearchParams) {
  try {
    await connectDB();
    const limit = parseInt(searchParams.get("limit") || "12");

    const testimonials = await Testimonial.find({
      rating: { $gte: 4 },
      hidden: { $ne: true },
    })
      .sort({ createdAt: -1 })
      .limit(limit);

    return successResponse({ testimonials });
  } catch (err) {
    return handleError(err);
  }
}

// ─── Admin: sab testimonials dikhao, hidden bhi (moderation ke liye) ────────
export async function adminGetTestimonialsController() {
  try {
    await connectDB();
    const testimonials = await Testimonial.find().sort({ createdAt: -1 });
    return successResponse({ testimonials });
  } catch (err) {
    return handleError(err);
  }
}

// ─── Admin: hide/show toggle ──────────────────────────────────────────────────
export async function adminToggleTestimonialVisibilityController(id: string) {
  try {
    await connectDB();
    const t = await Testimonial.findById(id);
    if (!t) return errorResponse("Testimonial not found", 404);
    t.hidden = !t.hidden;
    await t.save();
    return successResponse({ message: t.hidden ? "Feedback hide kar diya" : "Feedback dobara show ho gaya", testimonial: t });
  } catch (err) {
    return handleError(err);
  }
}

export async function adminDeleteTestimonialController(id: string) {
  try {
    await connectDB();
    const t = await Testimonial.findByIdAndDelete(id);
    if (!t) return errorResponse("Testimonial not found", 404);
    return successResponse({ message: "Deleted" });
  } catch (err) {
    return handleError(err);
  }
}