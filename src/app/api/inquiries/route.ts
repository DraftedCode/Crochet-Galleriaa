import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getDisplayProductName } from "@/lib/products";
import { hasPrismaCode } from "@/lib/prisma-errors";
import { enforceRateLimit } from "@/lib/rate-limit";
import { inquirySchema } from "@/lib/validation";
import { z } from "zod";

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const inquiries = await prisma.orderInquiry.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return NextResponse.json({ inquiries });
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!(await enforceRateLimit(`inquiry:${ip}`, 5, 60 * 60 * 1000))) {
    return NextResponse.json({ error: "Too many inquiries. Please try again later." }, { status: 429 });
  }
  const body: unknown = await request.json().catch(() => null);
  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid inquiry details.", details: parsed.error.flatten() }, { status: 400 });

  const products = await prisma.product.findMany({
    where: { id: { in: parsed.data.items.map((item) => item.productId) }, isActive: true },
    select: { id: true, name: true, price: true, discountedPrice: true, stock: true },
  });
  const byId = new Map(products.map((product) => [product.id, product]));
  const items = parsed.data.items.map((item) => {
    const product = byId.get(item.productId);
    if (!product || item.quantity > product.stock) return null;
    return { productId: product.id, name: getDisplayProductName(product.name), quantity: item.quantity, price: Number(product.discountedPrice ?? product.price) };
  });
  if (items.some((item) => item === null)) {
    return NextResponse.json({ error: "A requested product is unavailable or has insufficient stock." }, { status: 409 });
  }
  const canonicalItems = items.filter((item): item is NonNullable<typeof item> => item !== null);
  const total = canonicalItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const inquiry = await prisma.orderInquiry.create({
    data: {
      customerName: parsed.data.customerName,
      phone: parsed.data.phone,
      address: parsed.data.address,
      items: canonicalItems,
      total,
    },
  });
  return NextResponse.json({ inquiry: { id: inquiry.id, status: inquiry.status } }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body: unknown = await request.json().catch(() => null);
  const parsed = z.object({
    id: z.string().min(1),
    status: z.enum(["NEW", "CONTACTED", "COMPLETED", "CANCELLED"]),
  }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid inquiry status." }, { status: 400 });
  try {
    const inquiry = await prisma.orderInquiry.update({ where: { id: parsed.data.id }, data: { status: parsed.data.status } });
    return NextResponse.json({ inquiry });
  } catch (error) {
    if (hasPrismaCode(error, "P2025")) return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
    throw error;
  }
}

export async function DELETE(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "An inquiry ID is required." }, { status: 400 });
  try {
    await prisma.orderInquiry.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (hasPrismaCode(error, "P2025")) return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
    throw error;
  }
}
