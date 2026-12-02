import { uploadImage, deleteImage } from "@/app/lib/cloudinary";
import connectDB from "@/app/lib/db";
import { handleError, successResponse, errorResponse } from "@/app/middleware/response";
import { validate } from "@/app/middleware/validate";
import Category from "@/app/models/Category";

// Public - GET all active categories
export async function getActiveCategoriesController() {
  try {
    await connectDB();
    const categories = await Category.find({ isActive: true })
      .populate("parentCategory", "name slug")
      .sort({ order: 1, name: 1 }); // ✅ order se sort, fallback name
    return successResponse({ categories });
  } catch (err) {
    return handleError(err);
  }
}

// Public - GET single category by slug
export async function getCategoryBySlugController(slug: string) {
  try {
    await connectDB();
    const category = await Category.findOne({ slug, isActive: true });
    if (!category) return errorResponse("Category not found", 404);
    return successResponse({ category });
  } catch (err) {
    return handleError(err);
  }
}

// Admin - GET all categories (including inactive)
export async function adminGetAllCategoriesController() {
  try {
    await connectDB();
    const categories = await Category.find()
      .populate("parentCategory", "name slug")
      .sort({ order: 1, createdAt: -1 }); // ✅ order se sort, fallback createdAt
    return successResponse({ categories });
  } catch (err) {
    return handleError(err);
  }
}

// Admin - POST create category
export async function createCategoryController(body: any) {
  try {
    const validationError = validate(body, {
      name: { required: true, type: "string" },
    });
    if (validationError) return validationError;

    await connectDB();

    const existing = await Category.findOne({ name: body.name.trim() });
    if (existing) return errorResponse("Category already exists", 400);

    let image = null;
    if (body.image) {
      const uploaded = await uploadImage(body.image, "ecommerce/categories");
      image = { url: uploaded.url, publicId: uploaded.publicId };
    }

    const slug = body.name.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "");

    const slugExists = await Category.findOne({ slug });
    if (slugExists) return errorResponse("Is naam ki category already exist karti hai", 400);

    const category = await Category.create({
      name:           body.name.trim(),
      slug,
      image,
      parentCategory: body.parentCategory || null,
      isActive:       body.isActive !== undefined ? body.isActive : true,
      order:          body.order !== undefined ? body.order : 0, // ✅ order field
    });

    return successResponse({ message: "Category created", category }, 201);
  } catch (err) {
    return handleError(err);
  }
}

// Admin - PUT update category
export async function updateCategoryController(id: string, body: any) {
  try {
    await connectDB();

    const category = await Category.findById(id);
    if (!category) return errorResponse("Category not found", 404);

    if (body.name) {
      category.name = body.name.trim();
      category.slug = body.name.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "");
    }
    if (body.isActive !== undefined) category.isActive = body.isActive;
    if (body.parentCategory !== undefined) category.parentCategory = body.parentCategory || null;
    if (body.order !== undefined) category.order = body.order; 

    if (body.image) {
      if (category.image?.publicId) {
        await deleteImage(category.image.publicId);
      }
      const uploaded = await uploadImage(body.image, "ecommerce/categories");
      category.image = { url: uploaded.url, publicId: uploaded.publicId };
    }

    await category.save();
    return successResponse({ message: "Category updated", category });
  } catch (err) {
    return handleError(err);
  }
}

// Admin - DELETE category
export async function deleteCategoryController(id: string) {
  try {
    await connectDB();

    const category = await Category.findById(id);
    if (!category) return errorResponse("Category not found", 404);

    if (category.image?.publicId) {
      await deleteImage(category.image.publicId);
    }

    await category.deleteOne();
    return successResponse({ message: "Category deleted" });
  } catch (err) {
    return handleError(err);
  }
}

// Admin - PUT reorder categories
export async function reorderCategoriesController(body: any) {
  try {
    const { categories } = body;

    if (!categories || !Array.isArray(categories)) {
      return errorResponse("Invalid data", 400);
    }

    await connectDB();

    const updates = categories.map(({ _id, order }: { _id: string; order: number }) =>
      Category.findByIdAndUpdate(_id, { order }, { new: true })
    );

    await Promise.all(updates);

    return successResponse({ message: "Categories reordered" });
  } catch (err) {
    return handleError(err);
  }
}