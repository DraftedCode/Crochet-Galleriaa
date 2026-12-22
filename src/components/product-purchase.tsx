"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Minus, Plus, ShoppingBag, Sparkles } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { getDisplayProductName, getProductPrice, hasProductDiscount } from "@/lib/products";
import { createWhatsAppLink } from "@/lib/whatsapp";
import type { Product } from "@/types";

export function ProductPurchase({ product, whatsappNumber }: { product: Product; whatsappNumber: string }) {
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");
  const [activeImage, setActiveImage] = useState(product.image);
  const [added, setAdded] = useState(false);
  const { add } = useCart();
  const displayName = getDisplayProductName(product.name);
  const salePrice = getProductPrice(product);
  const isDiscounted = hasProductDiscount(product);
  const images = Array.from(new Set([product.image, ...product.images]));
  const orderLink = createWhatsAppLink(whatsappNumber, [{ name: `${product.name}${note.trim() ? ` — ${note.trim()}` : ""}`, price: salePrice, quantity }]);

  function addToBag() {
    add(product, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <section className="detail-layout section-shell">
      <div className="detail-gallery">
        <div className="detail-main-image"><Image src={activeImage} alt={displayName} fill priority sizes="(max-width: 760px) 100vw, 56vw" /></div>
        {images.length > 1 && <div className="detail-thumbnails">{images.map((image, index) => <button key={image} className={image === activeImage ? "selected" : ""} onClick={() => setActiveImage(image)} aria-label={`View product photo ${index + 1}`}><Image src={image} alt="" fill sizes="100px" /></button>)}</div>}
        <div className="detail-photo-note"><Sparkles size={16} /><span>Every flower is crocheted by hand, stitch by stitch.</span></div>
      </div>
      <div className="detail-copy">
        <Link className="back-link" href="/shop"><ArrowLeft size={15} /> BACK TO THE FLOWER SHOP</Link>
        <span className="eyebrow">{product.category.name.toUpperCase()} · MADE WITH HEART</span>
        <h1>{displayName}</h1>
        <div className={`detail-price ${isDiscounted ? "discounted" : ""}`}>{isDiscounted && <del>PKR {product.price.toLocaleString("en-PK")}</del>}<strong>PKR {salePrice.toLocaleString("en-PK")}</strong></div>
        <p className="detail-description">{product.description}</p>
        <span className={`detail-availability ${product.stock ? "" : "out"}`}><i />{product.stock ? `${product.stock} lovingly made, ready to go` : "This little beauty is resting for now"}</span>
        {product.category.slug === "gajras" && <label className="custom-note">A little personal touch <span>OPTIONAL</span><input value={note} onChange={(event) => setNote(event.target.value)} maxLength={100} placeholder="Colour, occasion or a note for our florist" /></label>}
        <div className="detail-order-row">
          <div className="quantity-control"><button aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={15} /></button><span>{quantity}</span><button aria-label="Increase quantity" onClick={() => setQuantity(Math.min(product.stock || 1, quantity + 1))}><Plus size={15} /></button></div>
          <span className="detail-line-total">PKR {(salePrice * quantity).toLocaleString("en-PK")}</span>
        </div>
        <button className="button button-dark detail-add" onClick={addToBag} disabled={!product.stock}>{added ? <><Check size={17} /> Tucked into your bag</> : <><ShoppingBag size={17} /> Add to your bag</>}</button>
        {whatsappNumber && <a className="button button-outline detail-whatsapp" href={orderLink} target="_blank" rel="noreferrer">Order this on WhatsApp <ArrowRight size={17} /></a>}
        <div className="detail-promises"><p><span>✿</span> Soft yarn, carefully crocheted</p><p><span>♡</span> A handwritten note, if you wish</p><p><span>↗</span> Delivery details confirmed by WhatsApp</p></div>
        <div className="detail-sku">A LITTLE FLOWER STORY · {product.slug.toUpperCase()}</div>
      </div>
    </section>
  );
}
