import { getDisplayProductName } from "@/lib/products";

export type OrderLine = { name: string; price: number; quantity: number };

export function createWhatsAppLink(number: string, items: OrderLine[], customer?: { name?: string; address?: string }) {
  const lines = [
    "Hello! I want to order the following product:",
    "",
    ...items.flatMap((item) => [
      `Product: ${getDisplayProductName(item.name)}`,
      `Price: PKR ${item.price.toLocaleString("en-PK")}`,
      `Quantity: ${item.quantity}`,
      `Total: PKR ${(item.price * item.quantity).toLocaleString("en-PK")}`,
      "",
    ]),
    `Order total: PKR ${items.reduce((sum, item) => sum + item.price * item.quantity, 0).toLocaleString("en-PK")}`,
  ];
  if (customer?.name) lines.push(`Customer name: ${customer.name}`);
  if (customer?.address) lines.push(`Delivery address: ${customer.address}`);
  lines.push("", "Please confirm availability and delivery details.");
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(lines.join("\n"))}`;
}
