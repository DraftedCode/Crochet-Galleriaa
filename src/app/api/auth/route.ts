import { compare } from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createSessionToken, getAdmin, sessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";

const credentialsSchema = z.object({ email: z.email(), password: z.string().min(1).max(200) });

export async function GET() {
  const admin = await getAdmin();
  return admin ? NextResponse.json({ admin }) : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function POST(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!(await enforceRateLimit(`login:${forwarded}`, 5, 15 * 60 * 1000))) {
    return NextResponse.json({ error: "Too many sign-in attempts. Try again in 15 minutes." }, { status: 429 });
  }
  const body: unknown = await request.json().catch(() => null);
  const parsed = credentialsSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });

  const admin = await prisma.admin.findUnique({ where: { email: parsed.data.email.trim().toLowerCase() } });
  if (!admin || !(await compare(parsed.data.password, admin.passwordHash))) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  const response = NextResponse.json({ admin: { id: admin.id, name: admin.name, email: admin.email } });
  response.cookies.set(sessionCookie.name, createSessionToken(admin.id), sessionCookie.options);
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(sessionCookie.name, "", { ...sessionCookie.options, maxAge: 0 });
  return response;
}
