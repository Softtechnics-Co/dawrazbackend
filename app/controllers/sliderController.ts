import { uploadImage, deleteImage } from "@/app/lib/cloudinary";
import connectDB from "@/app/lib/db";
import { handleError, successResponse, errorResponse } from "@/app/middleware/response";
import Slider from "@/app/models/Slider";

// ── Public: GET all active sliders ────────────────────────────────────────────
export async function getActiveSlidersController() {
  try {
    await connectDB();
    const sliders = await Slider.find({ isActive: true }).sort({ order: 1, createdAt: -1 });
    return successResponse({ sliders });
  } catch (err) {
    return handleError(err);
  }
}

// ── Admin: GET all sliders ─────────────────────────────────────────────────────
export async function adminGetAllSlidersController() {
  try {
    await connectDB();
    const sliders = await Slider.find().sort({ order: 1, createdAt: -1 });
    return successResponse({ sliders });
  } catch (err) {
    return handleError(err);
  }
}

// ── Admin: POST create slider ──────────────────────────────────────────────────
// Body: { image (base64), heading1, heading2, heading3, buttonText, buttonLink, order, isActive }
export async function createSliderController(body: any) {
  try {
    if (!body.image) return errorResponse("image (base64) is required", 400);

    await connectDB();

    const uploaded = await uploadImage(body.image, "ecommerce/slider");

    const slider = await Slider.create({
      image:      { url: uploaded.url, publicId: uploaded.publicId },
      heading1:   body.heading1   ?? "",
      heading2:   body.heading2   ?? "",
      heading3:   body.heading3   ?? "",
      buttonText: body.buttonText ?? "Shop Now",
      buttonLink: body.buttonLink ?? "/",
      isActive:   body.isActive   !== undefined ? body.isActive : true,
      order:      body.order      ?? 0,
    });

    return successResponse({ message: "Slider created", slider }, 201);
  } catch (err) {
    return handleError(err);
  }
}

// ── Admin: PUT update slider ───────────────────────────────────────────────────
// Body: any subset of { image, heading1, heading2, heading3, buttonText, buttonLink, isActive, order }
export async function updateSliderController(id: string, body: any) {
  try {
    await connectDB();

    const slider = await Slider.findById(id);
    if (!slider) return errorResponse("Slider not found", 404);

    // Replace image on Cloudinary if new one provided
    if (body.image) {
      await deleteImage(slider.image.publicId);
      const uploaded = await uploadImage(body.image, "ecommerce/slider");
      slider.image = { url: uploaded.url, publicId: uploaded.publicId };
    }

    if (body.heading1   !== undefined) slider.heading1   = body.heading1;
    if (body.heading2   !== undefined) slider.heading2   = body.heading2;
    if (body.heading3   !== undefined) slider.heading3   = body.heading3;
    if (body.buttonText !== undefined) slider.buttonText = body.buttonText;
    if (body.buttonLink !== undefined) slider.buttonLink = body.buttonLink;
    if (body.isActive   !== undefined) slider.isActive   = body.isActive;
    if (body.order      !== undefined) slider.order      = body.order;

    await slider.save();
    return successResponse({ message: "Slider updated", slider });
  } catch (err) {
    return handleError(err);
  }
}

// ── Admin: DELETE slider ───────────────────────────────────────────────────────
export async function deleteSliderController(id: string) {
  try {
    await connectDB();

    const slider = await Slider.findById(id);
    if (!slider) return errorResponse("Slider not found", 404);

    await deleteImage(slider.image.publicId);
    await slider.deleteOne();

    return successResponse({ message: "Slider deleted" });
  } catch (err) {
    return handleError(err);
  }
}
