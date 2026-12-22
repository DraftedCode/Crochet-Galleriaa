import assert from "node:assert/strict";
import test from "node:test";
import { getDisplayProductName, getProductPrice, hasProductDiscount } from "@/lib/products";

test("adds Crocheted before a product name", () => {
  assert.equal(getDisplayProductName("Pink Rose Bouquet"), "Crocheted Pink Rose Bouquet");
});

test("does not duplicate the Crocheted prefix", () => {
  assert.equal(getDisplayProductName("crocheted Pink Rose Bouquet"), "crocheted Pink Rose Bouquet");
});

test("uses a valid discounted price as the sale price", () => {
  const product = { price: 1500, discountedPrice: 1200 };
  assert.equal(getProductPrice(product), 1200);
  assert.equal(hasProductDiscount(product), true);
});

test("ignores a discount that is not below the regular price", () => {
  assert.equal(getProductPrice({ price: 1500, discountedPrice: 1500 }), 1500);
  assert.equal(hasProductDiscount({ price: 1500, discountedPrice: 1500 }), false);
});
