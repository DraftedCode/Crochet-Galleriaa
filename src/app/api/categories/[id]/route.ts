import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasPrismaCode } from "@/lib/prisma-errors";
import { categorySchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body: unknown = await request.json().catch(() => null);
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid collection details.", details: parsed.error.flatten() }, { status: 400 });
  try {
    const category = await prisma.category.update({ where: { id }, data: parsed.data });
    return NextResponse.json({ category });
  } catch (error) {
    if (hasPrismaCode(error, "P2002")) return NextResponse.json({ error: "A collection with this name or URL slug already exists." }, { status: 409 });
    if (hasPrismaCode(error, "P2025")) return NextResponse.json({ error: "Collection not found." }, { status: 404 });
    throw error;
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const category = await prisma.category.findUnique({ where: { id }, include: { _count: { select: { products: true } } } });
  if (!category) return NextResponse.json({ error: "Collection not found." }, { status: 404 });
  if (category._count.products) {
    return NextResponse.json({ error: "Move or delete this collection's products before deleting it." }, { status: 409 });
  }
  try {
    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (hasPrismaCode(error, "P2003")) return NextResponse.json({ error: "Move or delete this collection's products before deleting it." }, { status: 409 });
    if (hasPrismaCode(error, "P2025")) return NextResponse.json({ error: "Collection not found." }, { status: 404 });
    throw error;
  }
}
