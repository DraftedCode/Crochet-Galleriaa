import type { Metadata } from "next";
import { ProductCard } from "@/components/product-card";
import { prisma } from "@/lib/prisma";
import type { Product } from "@/types";

export const metadata: Metadata = { title: "The Flower Shop", description: "Shop handmade crochet flowers, thoughtful gifts and crocheted jasmine gajras." };

export default async function ShopPage() {
  let products: Product[] = [];
  let categories: { name: string; slug: string }[] = [];
  let whatsapp = process.env.WHATSAPP_NUMBER ?? "";
  let error = false;
  try {
    const [productRows, categoryRows, settings] = await Promise.all([
      prisma.product.findMany({ where: { isActive: true }, include: { category: { select: { name: true, slug: true } } }, orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }] }),
      prisma.category.findMany({ select: { name: true, slug: true }, orderBy: { name: "asc" } }),
      prisma.storeSettings.findUnique({ where: { id: "store" }, select: { whatsappNumber: true } }),
    ]);
    products = productRows.map((product) => ({ ...product, price: Number(product.price), discountedPrice: product.discountedPrice === null ? null : Number(product.discountedPrice) })) as unknown as Product[];
    categories = categoryRows;
    if (settings?.whatsappNumber) whatsapp = settings.whatsappNumber;
  } catch (cause) {
    console.error("Could not load the flower shop.", cause);
    error = true;
  }
  return <section className="shop-page section-shell">
    <div className="page-intro"><span className="eyebrow">CROCHETED BY HAND, MADE WITH HEART</span><h1>A little something <em>lovely.</em></h1><p>Thoughtful yarn flowers for big feelings, small gestures and all the in-between.</p></div>
    <nav className="category-pills" aria-label="Shop flower categories"><a className="active" href="/shop">Everything</a>{categories.map((category) => <a key={category.slug} href={`/collections/${category.slug}`}>{category.name}</a>)}</nav>
    {error ? <div className="setup-notice"><strong>Your shop is ready to open.</strong><span>Prepare the local database, then run <code>npm run db:migrate</code> and <code>npm run db:seed</code>.</span></div>
      : products.length === 0 ? <p className="empty-note">There are no published flowers just yet. Our studio is stitching something lovely.</p>
        : <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} whatsappNumber={whatsapp} />)}</div>}
  </section>;
}
