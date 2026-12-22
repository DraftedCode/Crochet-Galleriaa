import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasPrismaCode } from "@/lib/prisma-errors";
import { productSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const product = await prisma.product.findFirst({
    where: { OR: [{ id }, { slug: id }], isActive: true },
    include: { category: { select: { name: true, slug: true } } },
  });
  return product
    ? NextResponse.json({ product })
    : NextResponse.json({ error: "Product not found." }, { status: 404 });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body: unknown = await request.json().catch(() => null);
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid product details.", details: parsed.error.flatten() }, { status: 400 });
  try {
    const product = await prisma.product.update({ where: { id }, data: parsed.data, include: { category: true } });
    return NextResponse.json({ product });
  } catch (error) {
    if (hasPrismaCode(error, "P2025")) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    if (hasPrismaCode(error, "P2002")) {
      return NextResponse.json({ error: "A product with this URL slug already exists." }, { status: 409 });
    }
    if (hasPrismaCode(error, "P2003")) return NextResponse.json({ error: "Choose an existing collection for this product." }, { status: 400 });
    throw error;
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (hasPrismaCode(error, "P2025")) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    throw error;
  }
}
