import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { ProductPurchase } from "@/components/product-purchase";
import { getDisplayProductName } from "@/lib/products";
import { prisma } from "@/lib/prisma";
import type { Product } from "@/types";

type Props = { params: Promise<{ slug: string }> };

async function getProduct(slug: string) {
  return prisma.product.findUnique({
    where: { slug, isActive: true },
    include: { category: { select: { name: true, slug: true } } },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug).catch((error) => {
    console.error("Could not load product metadata.", error);
    return null;
  });
  if (!product) return { title: "Flower not found" };
  return {
    title: getDisplayProductName(product.name),
    description: product.description,
    openGraph: { title: `${getDisplayProductName(product.name)} | Crochet Galleriaaa`, description: product.description, images: [product.image], type: "website" },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  let product;
  try {
    product = await getProduct(slug);
  } catch (error) {
    console.error("Could not load product details.", error);
    return <section className="shop-page section-shell"><div className="setup-notice"><strong>The flower studio is taking a moment.</strong><span>Check your database connection, then try again.</span></div></section>;
  }
  if (!product) notFound();
  const [relatedRows, settings] = await Promise.all([prisma.product.findMany({
    where: { categoryId: product.categoryId, isActive: true, id: { not: product.id } },
    include: { category: { select: { name: true, slug: true } } },
    take: 4,
  }), prisma.storeSettings.findUnique({ where: { id: "store" }, select: { whatsappNumber: true } }).catch((error) => {
    console.error("Could not load the studio's WhatsApp number.", error);
    return null;
  })]);
  const related = relatedRows.map((relatedProduct) => ({ ...relatedProduct, price: Number(relatedProduct.price), discountedPrice: relatedProduct.discountedPrice === null ? null : Number(relatedProduct.discountedPrice) })) as unknown as Product[];
  const item = { ...product, price: Number(product.price), discountedPrice: product.discountedPrice === null ? null : Number(product.discountedPrice) } as unknown as Product;
  return <>
    <ProductPurchase product={item} whatsappNumber={settings?.whatsappNumber || process.env.WHATSAPP_NUMBER || ""} />
    {related.length > 0 && <section className="related-section section-shell"><div className="section-heading"><div><span className="eyebrow">A FEW MORE FLOWER STORIES</span><h2>More to <em>adore.</em></h2></div></div><div className="product-grid">{related.map((relatedProduct) => <ProductCard key={relatedProduct.id} product={relatedProduct} whatsappNumber={settings?.whatsappNumber || process.env.WHATSAPP_NUMBER || ""} />)}</div></section>}
  </>;
}
