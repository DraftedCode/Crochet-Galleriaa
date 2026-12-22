import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "petal_admin_session";
const SESSION_AGE = 60 * 60 * 12;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET must contain at least 32 characters.");
  return value;
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createSessionToken(adminId: string) {
  const payload = Buffer.from(JSON.stringify({ adminId, expiresAt: Date.now() + SESSION_AGE * 1000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function verifySessionToken(token: string | undefined) {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const value = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      adminId?: string;
      expiresAt?: number;
    };
    if (!value.adminId || !value.expiresAt || value.expiresAt < Date.now()) return null;
    return value.adminId;
  } catch {
    return null;
  }
}

export async function getAdmin() {
  const jar = await cookies();
  const adminId = verifySessionToken(jar.get(COOKIE_NAME)?.value);
  if (!adminId) return null;
  return prisma.admin.findUnique({ where: { id: adminId }, select: { id: true, name: true, email: true } });
}

export const sessionCookie = {
  name: COOKIE_NAME,
  options: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_AGE,
  },
};
