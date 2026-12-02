import { NextRequest } from "next/server";
import { requireAuth } from "@/app/middleware/auth";
import { uploadImage } from "@/app/lib/cloudinary";
import { handleError, successResponse, errorResponse } from "@/app/middleware/response";

// Folder map based on type
const FOLDER_MAP: Record<string, string> = {
  product:  "ecommerce/products",
  slider:   "ecommerce/slider",
  category: "ecommerce/categories",
};

// POST /api/upload
// Body: { images: string[], type: "product" | "slider" | "category" }
export async function POST(req: NextRequest) {
  const { error } = requireAuth(req);
  if (error) return error;

  try {
    const body = await req.json();

    const type   = body.type || "product";
    const folder = FOLDER_MAP[type] || "ecommerce/misc";

    // Accept single image or array
    const images: string[] = Array.isArray(body.images)
      ? body.images
      : body.image
      ? [body.image]
      : [];

    if (images.length === 0)
      return errorResponse("No images provided", 400);

    if (images.length > 5)
      return errorResponse("Max 5 images allowed at a time", 400);

    const uploads = await Promise.all(
      images.map((img) => uploadImage(img, folder))
    );

    return successResponse({
      message: "Uploaded successfully",
      images:  uploads,              // [{ url, publicId, width, height }]
      urls:    uploads.map((u) => u.url),
    });

  } catch (err) {
    return handleError(err);
  }
}

