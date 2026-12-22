"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, MoveUpRight } from "lucide-react";
import { getDisplayProductName, getProductPrice, hasProductDiscount } from "@/lib/products";
import type { Product } from "@/types";

export function FlowerCarousel({ products }: { products: Product[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const move = useCallback((direction: number) => setActive((index) => (index + direction + products.length) % products.length), [products.length]);
  useEffect(() => {
    if (paused || products.length < 2) return;
    const timer = window.setInterval(() => move(1), 4800);
    return () => window.clearInterval(timer);
  }, [paused, move, products.length]);
  if (!products.length) return <div className="carousel-empty">Our next crochet keepsakes are being stitched by hand.</div>;
  const product = products[active];
  const productName = getDisplayProductName(product.name);
  return (
    <section className="carousel-stage" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="carousel-orbit" aria-hidden="true" />
      {products.length > 1 && <div className="carousel-peeks">
        {[-1, 1].map((offset) => {
          const item = products[(active + offset + products.length) % products.length];
          return <button key={offset} className={`carousel-peek peek-${offset}`} onClick={() => move(offset)} aria-label={`Show ${getDisplayProductName(item.name)}`}>
            <Image src={item.image} alt="" fill sizes="180px" />
          </button>;
        })}
      </div>}
      <AnimatePresence mode="wait">
        <motion.article
          key={product.id}
          className="carousel-card"
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.65}
          onDragEnd={(_, info) => { if (info.offset.x < -65) move(1); else if (info.offset.x > 65) move(-1); }}
          initial={{ opacity: 0, scale: 0.9, rotateY: 10, x: 25 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0, x: 0 }}
          exit={{ opacity: 0, scale: 0.92, rotateY: -10, x: -25 }}
          transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <Link href={`/products/${product.slug}`} className="carousel-image">
            <Image src={product.image} alt={productName} fill priority sizes="(max-width: 640px) 82vw, 560px" />
            <span className="carousel-image-caption">CROCHETED BY HAND · MADE TO BE REMEMBERED</span>
          </Link>
          <div className="carousel-copy">
            <span className="eyebrow">{product.category.name} · FROM THE STUDIO</span>
            <h3>{productName}</h3>
            <p>{product.description}</p>
            <div className="carousel-foot"><span className={hasProductDiscount(product) ? "carousel-price discounted" : "carousel-price"}>{hasProductDiscount(product) && <del>PKR {product.price.toLocaleString("en-PK")}</del>}<strong>PKR {getProductPrice(product).toLocaleString("en-PK")}</strong></span><Link href={`/products/${product.slug}`}>Discover <MoveUpRight size={16} /></Link></div>
          </div>
        </motion.article>
      </AnimatePresence>
      <div className="carousel-controls">
        <button onClick={() => move(-1)} aria-label="Previous flower"><ArrowLeft size={17} /></button>
        <span>{String(active + 1).padStart(2, "0")} <i /> {String(products.length).padStart(2, "0")}</span>
        <button onClick={() => move(1)} aria-label="Next flower"><ArrowRight size={17} /></button>
      </div>
    </section>
  );
}
