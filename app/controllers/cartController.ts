// dawraz-collection/app/controllers/cartController.ts

import connectDB from "@/app/lib/db";
import { handleError, successResponse, errorResponse } from "@/app/middleware/response";
import Cart from "@/app/models/Cart";
import Product from "@/app/models/Product";

export async function getCartController(userId: string) {
  try {
    await connectDB();
    const cart = await Cart.findOne({ user: userId })
      .populate("items.product", "name images price stock isActive");
    return successResponse({ cart: cart || { items: [], totalAmount: 0 } });
  } catch (err) {
    return handleError(err);
  }
}

export async function addToCartController(userId: string, body: any) {
  try {
    await connectDB();

    const { productId, quantity = 1, size, colour } = body; // ✅ size + colour destructure

    if (!productId) return errorResponse("productId is required", 400);
    if (quantity < 1) return errorResponse("Quantity must be at least 1", 400);

    const product = await Product.findById(productId);
    if (!product || !product.isActive) return errorResponse("Product not found", 404);
    if (product.stock < quantity) return errorResponse(`Only ${product.stock} items in stock`, 400);

    let cart = await Cart.findOne({ user: userId });
    if (!cart) cart = new Cart({ user: userId, items: [] });

    // ✅ Match by productId + size + colour combo
    // (same product with different size/colour = different cart item)
    const existingIndex = cart.items.findIndex((i: any) =>
      i.product.toString() === productId &&
      (i.size   || null) === (size   || null) &&
      (i.colour || null) === (colour || null)
    );

    if (existingIndex > -1) {
      // Same product + same size + same colour → just increase qty
      const newQty = cart.items[existingIndex].quantity + quantity;
      if (newQty > product.stock) return errorResponse(`Only ${product.stock} items in stock`, 400);
      cart.items[existingIndex].quantity = newQty;
    } else {
      // New combination → new cart item
      cart.items.push({
        product:  productId,
        quantity,
        price:    product.price,
        size:     size   || null,  // ✅ save size
        colour:   colour || null,  // ✅ save colour
      });
    }

    await cart.save();
    await cart.populate("items.product", "name images price stock isActive");

    return successResponse({ message: "Added to cart", cart });

  } catch (err) {
    return handleError(err);
  }
}

export async function updateCartItemController(userId: string, productId: string, quantity: number) {
  try {
    await connectDB();

    if (quantity < 1) return errorResponse("Quantity must be at least 1", 400);

    const product = await Product.findById(productId);
    if (!product) return errorResponse("Product not found", 404);
    if (product.stock < quantity) return errorResponse(`Only ${product.stock} items in stock`, 400);

    const cart = await Cart.findOne({ user: userId });
    if (!cart) return errorResponse("Cart not found", 404);

    const item = cart.items.find((i: any) => i.product.toString() === productId);
    if (!item) return errorResponse("Item not in cart", 404);

    item.quantity = quantity;
    await cart.save();
    await cart.populate("items.product", "name images price stock isActive");

    return successResponse({ message: "Cart updated", cart });

  } catch (err) {
    return handleError(err);
  }
}

export async function removeFromCartController(userId: string, productId: string) {
  try {
    await connectDB();

    const cart = await Cart.findOne({ user: userId });
    if (!cart) return errorResponse("Cart not found", 404);

    cart.items = cart.items.filter((i: any) => i.product.toString() !== productId);
    await cart.save();

    return successResponse({ message: "Item removed", cart });

  } catch (err) {
    return handleError(err);
  }
}

export async function clearCartController(userId: string) {
  try {
    await connectDB();
    await Cart.findOneAndDelete({ user: userId });
    return successResponse({ message: "Cart cleared" });
  } catch (err) {
    return handleError(err);
  }
}


export async function mergeGuestCartController(userId: string, guestId: string) {
  try {
    await connectDB();

    const guestCart = await Cart.findOne({ user: guestId });
    if (!guestCart || guestCart.items.length === 0) {
      const userCart = await Cart.findOne({ user: userId })
        .populate("items.product", "name images price stock isActive");
      return successResponse({ cart: userCart || { items: [], totalAmount: 0 } });
    }

    let userCart = await Cart.findOne({ user: userId });
    if (!userCart) userCart = new Cart({ user: userId, items: [] });

    for (const gItem of guestCart.items as any[]) {
      const existingIndex = userCart.items.findIndex((i: any) =>
        i.product.toString() === gItem.product.toString() &&
        (i.size   || null) === (gItem.size   || null) &&
        (i.colour || null) === (gItem.colour || null)
      );
      if (existingIndex > -1) {
        userCart.items[existingIndex].quantity += gItem.quantity;
      } else {
        userCart.items.push({
          product: gItem.product, quantity: gItem.quantity,
          price: gItem.price, size: gItem.size, colour: gItem.colour,
        });
      }
    }

    await userCart.save();
    await Cart.findOneAndDelete({ user: guestId }); // guest cart clean up
    await userCart.populate("items.product", "name images price stock isActive");

    return successResponse({ cart: userCart });
  } catch (err) {
    return handleError(err);
  }
}