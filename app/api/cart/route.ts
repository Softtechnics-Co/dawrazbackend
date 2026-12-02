import { NextRequest } from "next/server";
import { requireAuth, getUser } from "@/app/middleware/auth";
import { getCartController, addToCartController, clearCartController } from "@/app/controllers/cartController";

export async function GET(req: NextRequest) {
  const user    = getUser(req)
  const guestId = req.nextUrl.searchParams.get('guestId')

  if (user) {
    return getCartController(user.id)
  } else if (guestId) {
    // token missing HO ya invalid/expired ho — dono cases mein guestId
    // par consistently fallback karo (pehle yahan sirf tab guestId use hota
    // jab token bilkul bheja hi na gaya ho, lekin frontend token hone par
    // guestId bhejta hi nahi tha — is se stale/expired token ki soorat mein
    // yeh hamesha khaali cart return karta, chahe item add ho chuka ho)
    return getCartController(guestId)
  } else {
    return Response.json({ success: true, cart: { items: [], totalAmount: 0 } })
  }
}

export async function POST(req: NextRequest) {
  const user = getUser(req)
  const body = await req.json()
  // token invalid/expired nikle to bhi wahi stable guestId use karo jo
  // GET mein use hota hai — pehle yahan guestId na milne par Date.now()
  // se ek naya random id bana deta tha, jisse har add-to-cart ek alag
  // "orphan" cart bana deta aur woh item kabhi cart mein dikhta hi nahi
  const userId = user ? user.id : `GUEST_${body.guestId || Date.now()}`
  return addToCartController(userId, body)
}

export async function DELETE(req: NextRequest) {
  const user    = getUser(req)
  const guestId = req.nextUrl.searchParams.get('guestId')

  if (user) {
    return clearCartController(user.id)
  } else if (guestId) {
    return clearCartController(guestId)
  } else {
    return Response.json({ success: false, message: "No user or guest ID" }, { status: 400 })
  }
}