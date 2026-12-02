import { NextRequest } from "next/server";
import { successResponse, errorResponse, handleError } from "@/app/middleware/response";
import { requireAdmin } from "@/app/middleware/auth";
import Area from "@/app/models/Area";

// PUT /api/admin/areas/:id
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = requireAdmin(req);
  if (error) return error;

  try {
    const { name, city, deliveryCharge, isActive, order } = await req.json();
    const area = await Area.findById(params.id);

    if (!area) {
      return errorResponse("Area not found", 404);
    }

    if (name !== undefined) area.name = name.trim();
    if (city !== undefined) area.city = city.trim();
    if (deliveryCharge !== undefined) {
      if (Number(deliveryCharge) < 0) {
        return errorResponse("Delivery charge cannot be negative", 400);
      }
      area.deliveryCharge = Number(deliveryCharge);
    }
    if (isActive !== undefined) area.isActive = isActive;
    if (order !== undefined) area.order = order;

    await area.save();
    return successResponse({ area, message: "Area updated successfully" });
  } catch (err: any) {
    return handleError(err);
  }
}

// DELETE /api/admin/areas/:id
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = requireAdmin(req);
  if (error) return error;

  try {
    const area = await Area.findByIdAndDelete(params.id);
    if (!area) {
      return errorResponse("Area nahi mila", 404);
    }
    return successResponse({ message: "Area delete ho gaya" });
  } catch (err: any) {
    return handleError(err);
  }
}