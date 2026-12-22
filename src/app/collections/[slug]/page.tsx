import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { prisma } from "@/lib/prisma";
import type { Product } from "@/types";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const category = await prisma.category.findUnique({ where: { slug } });
    return category
      ? { title: category.name, description: category.description, openGraph: { title: `${category.name} | Crochet Galleriaaa`, description: category.description } }
      : { title: "Flower collection" };
  } catch (error) {
    console.error("Could not load flower collection metadata.", error);
    return { title: "Flower collection" };
  }
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  let category;
  try {
    category = await prisma.category.findUnique({ where: { slug }, include: { products: { where: { isActive: true }, include: { category: { select: { name: true, slug: true } } }, orderBy: { createdAt: "desc" } } } });
  } catch (error) {
    console.error("Could not load this flower collection.", error);
    return <section className="shop-page section-shell"><div className="setup-notice"><strong>Our collection is taking a moment.</strong><span>Please check the database connection and try again.</span></div></section>;
  }
  if (!category) notFound();
  const products = category.products.map((product) => ({ ...product, price: Number(product.price), discountedPrice: product.discountedPrice === null ? null : Number(product.discountedPrice) })) as unknown as Product[];
  const settings = await prisma.storeSettings.findUnique({ where: { id: "store" }, select: { whatsappNumber: true } }).catch((error) => {
    console.error("Could not load the studio's WhatsApp number.", error);
    return null;
  });
  return <section className="shop-page collection-page section-shell">
    <div className="collection-banner">
      <Image src={category.image} alt={`${category.name} collection`} fill priority sizes="100vw" />
      <div><span className="eyebrow">A LITTLE BEAUTY, JUST FOR YOU</span><h1>{category.name}, <em>with love.</em></h1><p>{category.description}</p></div>
    </div>
    <div className="collection-results"><span>{products.length} thoughtful {products.length === 1 ? "arrangement" : "arrangements"}</span><a href="/shop">Back to everything →</a></div>
    {products.length ? <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} whatsappNumber={settings?.whatsappNumber || process.env.WHATSAPP_NUMBER || ""} />)}</div> : <p className="empty-note">This collection is being crocheted. Check back soon.</p>}
  </section>;
}
