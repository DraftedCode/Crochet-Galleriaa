import assert from "node:assert/strict";
import test from "node:test";
import { productSchema } from "@/lib/validation";

const product = {
  name: "Black Rose with Green Stem",
  slug: "black-rose-with-green-stem",
  description: "A hand-crocheted rose with a green stem.",
  price: 2500,
  image: "/products/black-crochet-rose-1.png",
  images: ["/products/black-crochet-rose-2.png"],
  categoryId: "roses",
  stock: 12,
  isFeatured: true,
  isActive: true,
};

test("accepts local public product photos and galleries", () => {
  assert.equal(productSchema.safeParse(product).success, true);
});

test("rejects local product photos outside the public product folder", () => {
  assert.equal(productSchema.safeParse({ ...product, image: "/products/../secret.png" }).success, false);
});

test("accepts a sale price lower than the regular price", () => {
  assert.equal(productSchema.safeParse({ ...product, price: 1500, discountedPrice: 1200 }).success, true);
});

test("rejects a sale price that is not lower than the regular price", () => {
  assert.equal(productSchema.safeParse({ ...product, price: 1500, discountedPrice: 1500 }).success, false);
});
