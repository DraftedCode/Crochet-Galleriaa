import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasPrismaCode } from "@/lib/prisma-errors";
import { productSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const admin = await getAdmin();
  const url = new URL(request.url);
  const category = url.searchParams.get("category");
  const search = url.searchParams.get("q")?.trim();
  const featured = url.searchParams.get("featured");
  const products = await prisma.product.findMany({
    where: {
      ...(admin ? {} : { isActive: true }),
      ...(category ? { category: { slug: category } } : {}),
      ...(featured === "true" ? { isFeatured: true } : {}),
      ...(search ? { name: { contains: search } } : {}),
    },
    include: { category: { select: { name: true, slug: true } } },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body: unknown = await request.json().catch(() => null);
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid product details.", details: parsed.error.flatten() }, { status: 400 });
  try {
    const product = await prisma.product.create({ data: parsed.data, include: { category: true } });
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    if (hasPrismaCode(error, "P2002")) {
      return NextResponse.json({ error: "A product with this URL slug already exists." }, { status: 409 });
    }
    if (hasPrismaCode(error, "P2003")) return NextResponse.json({ error: "Choose an existing collection for this product." }, { status: 400 });
    throw error;
  }
}
