import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { settingsSchema } from "@/lib/validation";

export async function GET() {
  const settings = await prisma.storeSettings.findUnique({ where: { id: "store" } });
  return settings
    ? NextResponse.json({ settings })
    : NextResponse.json({ error: "Store settings have not been initialized. Run the database seed." }, { status: 503 });
}

export async function PATCH(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body: unknown = await request.json().catch(() => null);
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid store settings.", details: parsed.error.flatten() }, { status: 400 });
  const settings = await prisma.storeSettings.upsert({
    where: { id: "store" },
    update: parsed.data,
    create: { id: "store", ...parsed.data },
  });
  return NextResponse.json({ settings });
}
