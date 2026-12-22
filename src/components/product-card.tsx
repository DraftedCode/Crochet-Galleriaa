"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MessageCircle, Plus } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { getDisplayProductName, getProductPrice, hasProductDiscount } from "@/lib/products";
import { createWhatsAppLink } from "@/lib/whatsapp";
import type { Product } from "@/types";

export function ProductCard({ product, whatsappNumber = "" }: { product: Product; whatsappNumber?: string }) {
  const { add } = useCart();
  const displayName = getDisplayProductName(product.name);
  const salePrice = getProductPrice(product);
  const isDiscounted = hasProductDiscount(product);
  return (
    <article className="product-card">
      <Link href={`/products/${product.slug}`} className="product-image-wrap">
        <Image src={product.image} alt={displayName} fill sizes="(max-width: 640px) 48vw, (max-width: 1000px) 30vw, 23vw" className="product-image" />
        {product.isFeatured && <span className="product-tag">Bestseller</span>}
        {isDiscounted && <span className="sale-tag">Sale</span>}
        <span className={`stock-tag ${product.stock ? "" : "sold-out"}`}>{product.stock ? "In stock" : "Sold out"}</span>
        <span className="image-arrow"><ArrowUpRight size={17} /></span>
      </Link>
      <div className="product-info">
        <span className="product-category">{product.category.name}</span>
        <Link href={`/products/${product.slug}`} className="product-name">{displayName}</Link>
        <p>{product.description}</p>
        <div className="product-card-bottom">
          <span className={`product-prices ${isDiscounted ? "discounted" : ""}`}><strong>PKR {salePrice.toLocaleString("en-PK")}</strong>{isDiscounted && <del>PKR {product.price.toLocaleString("en-PK")}</del>}</span>
          <div className="product-actions">
            {product.stock > 0 && <button className="quick-add" onClick={() => add(product)} aria-label={`Add ${displayName} to bag`}><Plus size={18} /></button>}
            {whatsappNumber && <a className="quick-whatsapp" href={createWhatsAppLink(whatsappNumber, [{ name: product.name, price: salePrice, quantity: 1 }])} target="_blank" rel="noreferrer" aria-label={`Order ${displayName} on WhatsApp`}><MessageCircle size={17} /></a>}
          </div>
        </div>
      </div>
    </article>
  );
}
