import { NextRequest } from "next/server";
import {
  submitTestimonialController,
  getTestimonialsController,
} from "@/app/controllers/testimonialController";

// GET /api/testimonials?limit=6 — public, homepage ke liye
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  return getTestimonialsController(searchParams);
}

// POST /api/testimonials — public, track-order page se feedback submit
export async function POST(req: NextRequest) {
  const body = await req.json();
  return submitTestimonialController(body);
}
