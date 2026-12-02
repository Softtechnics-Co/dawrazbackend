import { NextRequest } from "next/server";
import { getCategoryBySlugController } from "@/app/controllers/categoryController";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return getCategoryBySlugController(slug);
}

