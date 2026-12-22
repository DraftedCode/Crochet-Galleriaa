import { prisma } from "@/lib/prisma";

export async function getStoreSettings() {
  return prisma.storeSettings.findUnique({ where: { id: "store" } });
}

export function formatPrice(price: number | string | { toString(): string }) {
  return Number(price).toLocaleString("en-PK");
}
