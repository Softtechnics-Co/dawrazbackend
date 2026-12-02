import { handleError, successResponse, errorResponse } from "@/app/middleware/response";
import { validate } from "@/app/middleware/validate";
import { uploadImage, deleteImage } from "@/app/lib/cloudinary";
import Product from "@/app/models/Product";
import Category from "@/app/models/Category";
import connectDB from "@/app/lib/db";

function normalizeSizes(
  sizes: any[],
  fallbackPrice: number,
  fallbackOriginal: number
): any[] {
  if (!Array.isArray(sizes)) return [];
  return sizes
    .filter((s: any) => s)
    .map((s: any) => {
      if (typeof s === "string") {
        return {
          size:          s,
          price:         fallbackPrice,
          originalPrice: fallbackOriginal,
          stock:         0,
          sku:           "",
        };
      }
      return {
        size:          String(s.size || "").trim().toUpperCase(),
        price:         Number(s.price)         || fallbackPrice,
        originalPrice: Number(s.originalPrice) || 0,
        stock:         Number(s.stock)         || 0,
        sku:           String(s.sku || "").trim(),
      };
    })
    .filter((s: any) => s.size && s.price >= 0);
}

function normalizeColours(colours: any[]): any[] {
  if (!Array.isArray(colours)) return [];
  return colours
    .filter((c: any) => c)
    .map((c: any) => {
      if (typeof c === "string") {
        return { name: c.trim().toLowerCase(), image: "", stock: 0 };
      }
      return {
        name:  String(c.name || "").trim().toLowerCase(),
        image: c.image || "",
        stock: Number(c.stock) || 0,
      };
    })
    .filter((c: any) => c.name);
}

export async function getAllProductsController(searchParams: URLSearchParams) {
  try {
    await connectDB();

    const search     = searchParams.get("search")    || "";
    const categoryId = searchParams.get("category")  || "";
    const minPrice   = searchParams.get("minPrice")  || "";
    const maxPrice   = searchParams.get("maxPrice")  || "";
    const startDate  = searchParams.get("startDate") || "";
    const endDate    = searchParams.get("endDate")   || "";
    const inStock    = searchParams.get("inStock")   || "";
    const onSale     = searchParams.get("onSale")    || "";
    const popular    = searchParams.get("popular")   || "";
    const sortBy     = searchParams.get("sortBy")    || "createdAt";
    const sortOrder  = searchParams.get("sortOrder") || "desc";
    const page       = parseInt(searchParams.get("page")  || "1");
    const limit      = parseInt(searchParams.get("limit") || "12");

    const query: any = { isActive: true };

    if (search) {
      query.$or = [
        { name:        { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (categoryId) {
      const subCats = await Category.find({ parentCategory: categoryId }).select("_id");
      const catIds  = [categoryId, ...subCats.map((s: any) => s._id.toString())];
      query.category = { $in: catIds };
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    if (inStock === "true") query.stock = { $gt: 0 };

    // onSale=true → sirf wo products jinhe admin ne manually "On Sale" mark kiya he
    if (onSale === "true") query.isOnSale = true;

    if (popular === "true") query.isPopular = true;

    const allowedSorts = ["price", "createdAt", "name", "stock"];
    const sortField    = allowedSorts.includes(sortBy) ? sortBy : "createdAt";
    const sortDir      = sortOrder === "asc" ? 1 : -1;

    const total    = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate({
        path: "category",
        select: "name slug image parentCategory",
        populate: { path: "parentCategory", select: "name slug" },
      })
      .sort({ [sortField]: sortDir })
      .skip((page - 1) * limit)
      .limit(limit);

    return successResponse({
      products,
      total,
      page,
      pages: Math.ceil(total / limit),
      filters: { search, categoryId, minPrice, maxPrice, startDate, endDate, inStock, onSale, popular, sortBy, sortOrder },
    });
  } catch (err) {
    return handleError(err);
  }
}

export async function getProductByIdController(id: string) {
  try {
    await connectDB();
    const product = await Product.findById(id).populate({
      path: "category",
      select: "name slug image parentCategory",
      populate: { path: "parentCategory", select: "name slug" },
    });
    if (!product || !product.isActive) return errorResponse("Product not found", 404);
    return successResponse({ product });
  } catch (err) {
    return handleError(err);
  }
}

export async function createProductController(body: any) {
  try {
    const validationError = validate(body, {
      name:        { required: true, type: "string" },
      description: { required: true, type: "string" },
      price:       { required: true, type: "number", min: 0 },
      category:    { required: true, type: "string" },
    });
    if (validationError) return validationError;

    await connectDB();

    const category = await Category.findById(body.category);
    if (!category) return errorResponse("Category not found", 404);

    let images: { url: string; publicId: string }[] = [];
    if (body.images && Array.isArray(body.images) && body.images.length > 0) {
      images = await Promise.all(
        body.images.map((img: string) => uploadImage(img, "ecommerce/products"))
      );
    }

    const sizes = normalizeSizes(body.sizes || [], body.price || 0, body.originalPrice || 0);

    const product = new Product({
      name:          body.name,
      description:   body.description,
      price:         body.price || 0,
      originalPrice: body.originalPrice || undefined,
      category:      body.category,
      stock:         body.stock || 0,
      images,
      sizes,
      colours:       normalizeColours(body.colours || []),
      sku:           body.sku || undefined,
      isActive:      body.isActive !== undefined ? body.isActive : true,
      isPopular:     body.isPopular !== undefined ? body.isPopular : false,
      isOnSale:      body.isOnSale !== undefined ? body.isOnSale : false,
    });

    await product.save();

    await product.populate({
      path: "category",
      select: "name slug parentCategory",
      populate: { path: "parentCategory", select: "name slug" },
    });

    return successResponse({ message: "Product created", product }, 201);
  } catch (err) {
    return handleError(err);
  }
}

export async function updateProductController(id: string, body: any) {
  try {
    await connectDB();

    const product = await Product.findById(id);
    if (!product) return errorResponse("Product not found", 404);

    if (body.category) {
      const category = await Category.findById(body.category);
      if (!category) return errorResponse("Category not found", 404);
      product.category = body.category;
    }

    if (body.newImages && Array.isArray(body.newImages) && body.newImages.length > 0) {
      const uploaded = await Promise.all(
        body.newImages.map((img: string) => uploadImage(img, "ecommerce/products"))
      );
      product.images = [...(product.images || []), ...uploaded];
    }

    if (body.imageOrder && Array.isArray(body.imageOrder) && body.imageOrder.length > 0) {
      const currentImages = product.images || [];
      const reordered = body.imageOrder
        .map((url: string) => currentImages.find((img: any) => img.url === url))
        .filter(Boolean);
      const remaining = currentImages.filter(
        (img: any) => !body.imageOrder.includes(img.url)
      );
      product.images = [...reordered, ...remaining];
    }

    if (body.deleteImages && Array.isArray(body.deleteImages) && body.deleteImages.length > 0) {
      await Promise.all(body.deleteImages.map((pid: string) => deleteImage(pid)));
      product.images = (product.images || []).filter(
        (img: any) => !body.deleteImages.includes(img.publicId)
      );
    }

    if (body.name        !== undefined) product.name        = body.name;
    if (body.description !== undefined) product.description = body.description;
    if (body.sku         !== undefined) product.sku         = body.sku;
    if (body.isActive    !== undefined) product.isActive    = body.isActive;
    if (body.isPopular   !== undefined) product.isPopular   = body.isPopular;
    if (body.isOnSale    !== undefined) product.isOnSale    = body.isOnSale;
    if (body.colours     !== undefined) product.colours     = normalizeColours(body.colours);

    // ── Sizes + Stock ────────────────────────────────────────────────────────
    if (Array.isArray(body.sizes)) {
      product.sizes = normalizeSizes(
        body.sizes,
        body.price ?? product.price,
        body.originalPrice ?? product.originalPrice ?? 0
      );

      if (product.sizes.length > 0) {
        product.stock = product.sizes.reduce((sum: number, s: any) => sum + (s.stock || 0), 0);
        product.price = Math.min(...product.sizes.map((s: any) => s.price));
      } else {
        // sizes empty ho gayi — no-size fields se update karo
        if (body.price         !== undefined) product.price         = body.price;
        if (body.originalPrice !== undefined) product.originalPrice = body.originalPrice;
        if (body.stock         !== undefined) product.stock         = body.stock;
      }
    } else {
      if (body.price         !== undefined) product.price         = body.price;
      if (body.originalPrice !== undefined) product.originalPrice = body.originalPrice;
      if (body.stock         !== undefined) product.stock         = body.stock;
    }

    await product.save();

    await product.populate({
      path: "category",
      select: "name slug parentCategory",
      populate: { path: "parentCategory", select: "name slug" },
    });

    return successResponse({ message: "Product updated", product });
  } catch (err) {
    return handleError(err);
  }
}

export async function deleteProductController(id: string) {
  try {
    await connectDB();

    const product = await Product.findById(id);
    if (!product) return errorResponse("Product not found", 404);

    if (product.images?.length > 0) {
      await Promise.all(product.images.map((img: any) => deleteImage(img.publicId)));
    }

    await product.deleteOne();
    return successResponse({ message: "Product deleted" });
  } catch (err) {
    return handleError(err);
  }
}

export async function adminGetAllProductsController(searchParams: URLSearchParams) {
  try {
    await connectDB();

    const search     = searchParams.get("search")    || "";
    const categoryId = searchParams.get("category")  || "";
    const minPrice   = searchParams.get("minPrice")  || "";
    const maxPrice   = searchParams.get("maxPrice")  || "";
    const startDate  = searchParams.get("startDate") || "";
    const endDate    = searchParams.get("endDate")   || "";
    const inStock    = searchParams.get("inStock")   || "";
    const isActive   = searchParams.get("isActive")  || "";
    const sortBy     = searchParams.get("sortBy")    || "createdAt";
    const sortOrder  = searchParams.get("sortOrder") || "desc";
    const page       = parseInt(searchParams.get("page")  || "1");
    const limit      = parseInt(searchParams.get("limit") || "20");

    const query: any = {};

    if (search) {
      query.$or = [
        { name:        { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    if (categoryId)         query.category = categoryId;
    if (isActive !== "")    query.isActive  = isActive === "true";
    if (inStock === "true") query.stock     = { $gt: 0 };

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    const allowedSorts = ["price", "createdAt", "name", "stock"];
    const sortField    = allowedSorts.includes(sortBy) ? sortBy : "createdAt";
    const sortDir      = sortOrder === "asc" ? 1 : -1;

    const total    = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate({
        path: "category",
        select: "name slug parentCategory",
        populate: { path: "parentCategory", select: "name slug" },
      })
      .sort({ [sortField]: sortDir })
      .skip((page - 1) * limit)
      .limit(limit);

    return successResponse({ products, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    return handleError(err);
  }
}

export async function getCategoriesController() {
  try {
    await connectDB();
    const categories = await Category.find({ isActive: true }).select("name slug");
    return successResponse({ categories });
  } catch (err) {
    return handleError(err);
  }
}