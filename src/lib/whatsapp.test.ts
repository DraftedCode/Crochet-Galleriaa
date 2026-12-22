import assert from "node:assert/strict";
import test from "node:test";
import { createWhatsAppLink } from "@/lib/whatsapp";

test("builds an encoded product order with the requested price and quantity", () => {
  const link = createWhatsAppLink("+92 300 1234567", [{ name: "Pink Tulip Bouquet", price: 5200, quantity: 2 }]);
  const url = new URL(link);

  assert.equal(url.origin + url.pathname, "https://wa.me/923001234567");
  assert.match(url.searchParams.get("text") ?? "", /Product: Crocheted Pink Tulip Bouquet/);
  assert.match(url.searchParams.get("text") ?? "", /Price: PKR 5,200/);
  assert.match(url.searchParams.get("text") ?? "", /Quantity: 2/);
  assert.match(url.searchParams.get("text") ?? "", /Total: PKR 10,400/);
});

test("adds every cart line and customer delivery details to the inquiry", () => {
  const link = createWhatsAppLink("923001234567", [
    { name: "Red Rose Bouquet", price: 4500, quantity: 1 },
    { name: "Jasmine Gajra", price: 1200, quantity: 2 },
  ], { name: "Ayesha Khan", address: "12 Garden Street, Lahore" });
  const message = new URL(link).searchParams.get("text") ?? "";

  assert.match(message, /Product: Crocheted Red Rose Bouquet/);
  assert.match(message, /Product: Crocheted Jasmine Gajra/);
  assert.match(message, /Order total: PKR 6,900/);
  assert.match(message, /Customer name: Ayesha Khan/);
  assert.match(message, /Delivery address: 12 Garden Street, Lahore/);
  assert.match(message, /Please confirm availability and delivery details\./);
});
