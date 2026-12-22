import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Heart, Leaf, Sparkles } from "lucide-react";
import { FlowerCarousel } from "@/components/flower-carousel";
import { ProductCard } from "@/components/product-card";
import { TestimonialCarousel } from "@/components/testimonial-carousel";
import { prisma } from "@/lib/prisma";
import type { Product } from "@/types";
import { GajraFeature } from "@/components/gajra-feature";

export const metadata: Metadata = {
  title: { absolute: "Crochet Galleriaaa — Crochet Flowers & Handcrafted Gajras" },
  description: "Discover roses, tulips, lotus flowers and gajras, lovingly crocheted by hand at Crochet Galleriaaa.",
};

const collectionCards = [
  { title: "A dozen reasons", name: "Roses", slug: "roses", copy: "The classics, made personal.", image: "photo-1494972308805-463bc619d34e", className: "collection-rose" },
  { title: "A brighter kind of day", name: "Tulips", slug: "tulips", copy: "Colour that feels like sunshine.", image: "photo-1520763185298-1b434c919102", className: "collection-tulip" },
  { title: "Quietly extraordinary", name: "Lotus", slug: "lotus", copy: "A little moment of calm.", image: "photo-1596438459194-f275f413d6ff", className: "collection-lotus" },
  { title: "Woven by hand", name: "Gajras", slug: "gajras", copy: "A tradition, treasured anew.", image: "photo-1497250681960-ef046c08a56e", className: "collection-gajra" },
  { title: "For your favourite person", name: "Floral gifts", slug: "floral-gifts", copy: "The loveliest way to say it.", image: "photo-1526047932273-341f2a7631f9", className: "collection-gift" },
];

async function loadProducts() {
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      include: { category: { select: { name: true, slug: true } } },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 10,
    });
    return {
      products: products.map((product) => ({ ...product, price: Number(product.price), discountedPrice: product.discountedPrice === null ? null : Number(product.discountedPrice) })) as unknown as Product[],
      error: false,
    };
  } catch (error) {
    console.error("Could not load products. Check DATABASE_URL and run the database seed.", error);
    return { products: [] as Product[], error: true };
  }
}

export default async function HomePage() {
  const { products, error } = await loadProducts();
  let whatsapp = process.env.WHATSAPP_NUMBER ?? "";
  try {
    const settings = await prisma.storeSettings.findUnique({ where: { id: "store" }, select: { whatsappNumber: true } });
    if (settings?.whatsappNumber) whatsapp = settings.whatsappNumber;
  } catch (error) {
    console.error("Could not load the studio's WhatsApp number.", error);
  }
  const slides = products.slice(0, 5);
  const featured = products.filter((product) => product.isFeatured).slice(0, 4);
  return (
    <>
      <section className="hero editorial-hero">
        <div className="hero-content">
          <span className="hero-edition">01 <i /> A LITTLE BEAUTY, STITCHED BY HAND</span>
          <span className="eyebrow hero-eyebrow"><span /> CROCHET FLOWERS · GIFTS · HANDMADE GAJRAS <span /></span>
          <h1>Where every flower<br />tells a <em>story.</em></h1>
          <p>Soft yarn, patient stitches and handmade flowers that keep their beauty for years. Thoughtfully crocheted for all the things you want to say.</p>
          <div className="hero-buttons">
            <Link href="/shop" className="button button-dark">Explore the collection <ArrowUpRight size={17} /></Link>
            <Link href={whatsapp ? `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Hello! I would love a little help choosing crochet flowers.")}` : "/shop"} target={whatsapp ? "_blank" : undefined} className="button button-light">Order on WhatsApp <span>↗</span></Link>
          </div>
          <span className="hero-note">CROCHETED BY HAND <i /> MADE TO LAST</span>
          <a className="hero-scroll" href="#collections" aria-label="Scroll to explore"><ArrowDown size={15} /> TAKE A LITTLE LOOK</a>
        </div>
        <div className="hero-art">
          <span className="crochet-texture hero-crochet-texture" aria-hidden="true" />
          <div className="hero-art-glow" />
          <div className="hero-photo">
            <Image src="https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1500&q=90" alt="A soft pink floral gift arrangement" fill priority sizes="(max-width: 760px) 90vw, 48vw" className="hero-image" />
          </div>
          <span className="hero-art-stamp">MADE<br />WITH<br /><i>♡</i></span>
          <span className="hero-art-caption">SOFT YARN · PATIENT STITCHES · MADE TO LAST</span>
          <span className="hero-petal petal-one">✿</span><span className="hero-petal petal-two">✧</span><span className="hero-petal petal-three">✿</span>
          <span className="hero-vertical-note">SOFT YARN · SINCERE · SPECIAL</span>
        </div>
      </section>

      <section className="intro-strip">
        <span className="intro-flower">✳</span>
        <p>Not just flowers. <em>A feeling, stitched into every petal.</em></p>
        <span className="intro-flower">✳</span>
      </section>

      <section className="collections-section section-shell" id="collections">
        <div className="section-heading">
          <div><span className="eyebrow">A THOUGHTFUL LITTLE COLLECTION</span><h2>Find your kind<br />of <em>beautiful.</em></h2></div>
          <Link className="text-link" href="/shop">Wander through the shop <ArrowRight size={16} /></Link>
        </div>
        <div className="collection-grid">
          {collectionCards.map((item, index) => (
            <Link key={item.slug} className={`collection-card ${item.className} collection-${index}`} href={`/collections/${item.slug}`}>
              <Image src={`https://images.unsplash.com/${item.image}?auto=format&fit=crop&w=1000&q=85`} alt={`${item.name} floral collection`} fill sizes="(max-width: 700px) 48vw, 32vw" />
              <span className="collection-index">0{index + 1} / 05</span>
              <span className="collection-caption"><small>{item.title}</small><strong>{item.name}</strong><span>{item.copy} <ArrowUpRight size={15} /></span></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="showcase-section">
        <div className="showcase-heading section-shell"><span className="eyebrow">A SLOWER KIND OF SCROLL</span><h2>Meet the <em>keepsakes</em><br />everyone is talking about.</h2><p>Little works of art, looped from soft yarn, one careful stitch at a time.</p></div>
        <FlowerCarousel products={slides} />
      </section>

      <section className="featured-section section-shell">
        <div className="section-heading">
          <div><span className="eyebrow">THE CROCHET FLOWER EDIT</span><h2>Made for <em>meaning.</em></h2><p>The kind of flowers that say just the right thing, without a word.</p></div>
          <Link className="text-link" href="/shop">See everything <ArrowRight size={16} /></Link>
        </div>
        {error && <div className="setup-notice"><strong>Your flower studio is ready to bloom.</strong><span>Connect PostgreSQL and run <code>npm run db:migrate</code> and <code>npm run db:seed</code> to publish the editable demo collection.</span></div>}
        {!error && featured.length === 0 && <p className="empty-note">Our next little collection is being crocheted. Check back soon.</p>}
        <div className="product-grid">
          {featured.map((product) => <ProductCard key={product.id} product={product} whatsappNumber={whatsapp} />)}
        </div>
      </section>

      <GajraFeature whatsappNumber={whatsapp} />

      <section className="promise-section section-shell" id="about">
        <div className="promise-intro"><span className="eyebrow">A LITTLE ABOUT US</span><h2>Flowers should feel<br />like <em>someone thought<br />of you.</em></h2><p>That is the feeling we stitch into every bouquet, every crocheted gajra and every note that leaves our studio.</p><Link className="text-link" href="/shop">A little more about our flowers <ArrowRight size={16} /></Link></div>
        <div className="promise-list">
          <article><span><Leaf /></span><div><h3>Soft yarn, thoughtful details</h3><p>Every petal is crocheted individually with soft yarn and a little patience.</p></div><b>01</b></article>
          <article><span><Heart /></span><div><h3>Made to keep</h3><p>Our flowers never wilt; they are crocheted to be treasured again and again.</p></div><b>02</b></article>
          <article><span><Sparkles /></span><div><h3>A little bit of magic</h3><p>Beautiful wrapping, genuine care and a handmade keepsake for your favourite moments.</p></div><b>03</b></article>
        </div>
      </section>

      <section className="testimonial-section">
        <span className="eyebrow">KIND WORDS, KEPT CLOSE</span><h2>Notes from our <em>flower people.</em></h2>
        <TestimonialCarousel />
        <span className="testimonial-footnote">THANK YOU FOR LETTING US BE PART OF YOUR MOMENTS <span>♡</span></span>
      </section>

      <section className="newsletter-band"><span className="newsletter-sprig">✿</span><div><span className="eyebrow">A NOTE FROM THE FLOWER STUDIO</span><h2>A little more <em>lovely</em> in your inbox.</h2><p>New designs, lovely yarn colours and little reasons to celebrate.</p></div><Link href="/shop" className="button button-dark">Find your flowers <ArrowUpRight size={16} /></Link></section>
    </>
  );
}
