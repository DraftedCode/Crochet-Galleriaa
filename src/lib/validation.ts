import { z } from "zod";

const httpsUrl = z.url().refine((value) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}, "Use a secure HTTPS URL.");
const photoUrl = httpsUrl.refine((value) => {
  try {
    const hostname = new URL(value).hostname;
    return hostname === "images.unsplash.com" || hostname === "res.cloudinary.com";
  } catch {
    return false;
  }
}, "Use an Unsplash or Cloudinary image URL.");
const productPhotoUrl = z.union([
  photoUrl,
  z.string().regex(/^\/products\/[a-z0-9][a-z0-9-]*\.(?:png|jpe?g|webp)$/i, "Use a public image path under /products."),
]);
const optionalUrl = z.union([z.literal(""), httpsUrl]);

export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(140).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().min(10).max(2000),
  price: z.coerce.number().positive().max(10000000),
  discountedPrice: z.number().positive().max(10000000).nullable().default(null),
  image: productPhotoUrl,
  images: z.array(productPhotoUrl).max(8).default([]),
  categoryId: z.string().min(1),
  stock: z.coerce.number().int().min(0).max(100000),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
}).superRefine((product, context) => {
  if (product.discountedPrice !== null && product.discountedPrice >= product.price) {
    context.addIssue({ code: "custom", path: ["discountedPrice"], message: "Discounted price must be lower than the regular price." });
  }
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(500),
  image: photoUrl,
});

export const settingsSchema = z.object({
  storeName: z.string().trim().min(2).max(100),
  whatsappNumber: z.string().trim().regex(/^\d{8,15}$/),
  instagramUrl: optionalUrl,
  facebookUrl: optionalUrl,
  contactEmail: z.union([z.literal(""), z.email()]),
  logo: optionalUrl,
  description: z.string().trim().max(500),
});

export const inquirySchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(30),
  address: z.string().trim().min(5).max(500),
  items: z.array(z.object({
    productId: z.string().min(1),
    name: z.string().min(1).max(120),
    quantity: z.number().int().min(1).max(100),
    price: z.number().positive(),
  })).min(1).max(30),
  total: z.number().positive(),
});
