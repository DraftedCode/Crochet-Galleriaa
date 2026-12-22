import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const collections = [
  {
    name: "Roses",
    description: "Timeless roses for every beautiful moment.",
    image: "https://images.unsplash.com/photo-1494972308805-463bc619d34e?auto=format&fit=crop&w=1200&q=85",
  },
  {
    name: "Tulips",
    description: "A little colour, a lot of joy.",
    image: "https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=1200&q=85",
  },
  {
    name: "Lotus",
    description: "Serene, graceful and truly unforgettable.",
    image: "https://images.unsplash.com/photo-1596438459194-f275f413d6ff?auto=format&fit=crop&w=1200&q=85",
  },
  {
    name: "Gajras",
    description: "Crocheted yarn flowers, looped by hand and made to last.",
    image: "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?auto=format&fit=crop&w=1200&q=85",
  },
  {
    name: "Floral Gifts",
    description: "Thoughtful little luxuries for your favourite people.",
    image: "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1200&q=85",
  },
];

type DemoProduct = readonly [name: string, categoryName: string, description: string, price: number, photo: string, isFeatured: boolean, gallery?: string[], discountedPrice?: number | null, isDemo?: boolean];

const demos: DemoProduct[] = [
  ["Crocheted Black Rose", "Roses", "A black rose made with pure yarn.", 1500, "/products/black-crochet-rose-1.png", true, [
    "/products/black-crochet-rose-2.png",
    "/products/black-crochet-rose-3.png",
    "/products/black-crochet-rose-4.png",
  ], null, false],
  ["Crocheted Pink Rose", "Roses", "A soft pink rose crocheted by hand with detailed petals and green leaves.", 1500, "/products/pink-crochet-rose-1.png", true, [
    "/products/pink-crochet-rose-2.png",
    "/products/pink-crochet-rose-3.png",
  ], null, false],
];

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) {
    throw new Error("Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters before seeding.");
  }

  await prisma.product.deleteMany({
    where: { slug: { notIn: ["crocheted-black-rose", "crocheted-pink-rose"] } },
  });

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.admin.upsert({
    where: { email },
    update: { passwordHash, name: "Store Admin" },
    create: { email, passwordHash, name: "Store Admin" },
  });

  const categories = new Map<string, string>();
  for (const item of collections) {
    const category = await prisma.category.upsert({
      where: { slug: item.name.toLowerCase().replace(/\s+/g, "-") },
      update: item,
      create: { ...item, slug: item.name.toLowerCase().replace(/\s+/g, "-") },
    });
    categories.set(category.name, category.id);
  }

  for (const [name, categoryName, description, price, photo, isFeatured, images = [], discountedPrice = null, isDemo = true] of demos) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const image = photo.startsWith("/") ? photo : `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=1000&q=85`;
    if (slug === "crocheted-black-rose") {
      const previousProduct = await prisma.product.findUnique({ where: { slug: "black-rose-with-green-stem" } });
      const currentProduct = await prisma.product.findUnique({ where: { slug } });
      if (previousProduct && !currentProduct) {
        await prisma.product.update({
          where: { id: previousProduct.id },
          data: { name, slug, description, price, discountedPrice, image, images, categoryId: categories.get(categoryName)!, stock: 10, isFeatured, isActive: true },
        });
      }
    }
    await prisma.product.upsert({
      where: { slug },
      update: slug === "crocheted-black-rose" || slug === "crocheted-pink-rose"
        ? {
            name,
            slug,
            description,
            price,
            discountedPrice,
            image,
            images,
            categoryId: categories.get(categoryName)!,
            stock: 10,
            isFeatured,
            isActive: true,
          }
        : {},
      create: {
        name,
        slug,
        description: isDemo ? `${description} Demo product — sample price in PKR.` : description,
        price,
        discountedPrice,
        image,
        images,
        categoryId: categories.get(categoryName)!,
        stock: slug === "crocheted-black-rose" || slug === "crocheted-pink-rose" ? 10 : 12,
        isFeatured,
      },
    });
  }

  await prisma.storeSettings.upsert({
    where: { id: "store" },
    update: { storeName: "Crochet Galleriaaa" },
    create: {
      id: "store",
      storeName: "Crochet Galleriaaa",
      whatsappNumber: process.env.WHATSAPP_NUMBER ?? "",
      contactEmail: process.env.CONTACT_EMAIL ?? "",
      description: "Beautiful crochet flowers, handcrafted gajras and unforgettable floral moments.",
    },
  });
  console.log("Seed complete: admin, five collections, Crocheted Black Rose, Crocheted Pink Rose, and store settings.");
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
