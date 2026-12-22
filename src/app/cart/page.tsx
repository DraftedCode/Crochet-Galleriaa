"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { getDisplayProductName, getProductPrice, hasProductDiscount } from "@/lib/products";
import { createWhatsAppLink } from "@/lib/whatsapp";

export default function CartPage() {
  const { lines, subtotal, setQuantity, remove, clear } = useCart();
  const [openCheckout, setOpenCheckout] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ customerName: "", phone: "", address: "" });

  async function submitInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const settingsResponse = await fetch("/api/settings");
      const settingsResult = await settingsResponse.json() as { settings?: { whatsappNumber?: string }; error?: string };
      if (!settingsResponse.ok) throw new Error(settingsResult.error || "The shop's WhatsApp details are not available right now.");
      const whatsappNumber = settingsResult.settings?.whatsappNumber || "";
      if (!whatsappNumber) throw new Error("The shop has not set a WhatsApp number yet. Please contact the flower studio.");
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: lines.map(({ product, quantity }) => ({ productId: product.id, name: product.name, quantity, price: getProductPrice(product) })),
          total: subtotal,
        }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "We could not save your inquiry. Please try again.");
      const href = createWhatsAppLink(whatsappNumber, lines.map(({ product, quantity }) => ({ name: product.name, price: getProductPrice(product), quantity })), form);
      clear();
      window.location.assign(href);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!lines.length) return <section className="empty-cart section-shell"><div className="empty-cart-icon"><ShoppingBag size={30} /></div><span className="eyebrow">A LITTLE ROOM FOR SOMETHING LOVELY</span><h1>Your bag is <em>waiting.</em></h1><p>It looks like you haven&apos;t tucked any flowers in here just yet.</p><Link className="button button-dark" href="/shop">Wander through the shop <ArrowRight size={17} /></Link></section>;

  return <section className="cart-page section-shell">
    <Link className="back-link" href="/shop"><ArrowLeft size={15} /> KEEP WANDERING</Link>
    <div className="cart-heading"><div><span className="eyebrow">GOOD THINGS, GATHERED</span><h1>Your flower <em>bag.</em></h1></div><span>{lines.length} {lines.length === 1 ? "little lovely" : "little lovelies"}</span></div>
    <div className="cart-layout">
      <div className="cart-lines">{lines.map(({ product, quantity }) => <article className="cart-line" key={product.id}>
        <Link href={`/products/${product.slug}`} className="cart-line-image"><Image src={product.image} alt={getDisplayProductName(product.name)} fill sizes="120px" /></Link>
        <div className="cart-line-info"><span>{product.category.name}</span><Link href={`/products/${product.slug}`}>{getDisplayProductName(product.name)}</Link><span className="cart-line-prices">{hasProductDiscount(product) && <del>PKR {(product.price * quantity).toLocaleString("en-PK")}</del>}<strong>PKR {(getProductPrice(product) * quantity).toLocaleString("en-PK")}</strong></span>
          <div className="quantity-control cart-quantity"><button aria-label="Decrease quantity" onClick={() => setQuantity(product.id, quantity - 1)}><Minus size={13} /></button><span>{quantity}</span><button aria-label="Increase quantity" onClick={() => setQuantity(product.id, quantity + 1)}><Plus size={13} /></button></div>
        </div><button className="remove-line" aria-label={`Remove ${getDisplayProductName(product.name)}`} onClick={() => remove(product.id)}><Trash2 size={17} /></button>
      </article>)}</div>
      <aside className="cart-summary"><span className="eyebrow">A FEW LITTLE DETAILS</span><h2>Almost <em>yours.</em></h2><div className="summary-row"><span>Subtotal</span><strong>PKR {subtotal.toLocaleString("en-PK")}</strong></div><div className="summary-row summary-total"><span>Total before delivery</span><strong>PKR {subtotal.toLocaleString("en-PK")}</strong></div><p>Delivery arrangements and any little extras will be confirmed personally over WhatsApp.</p>
        {!openCheckout ? <button className="button button-dark checkout-button" onClick={() => setOpenCheckout(true)}>Continue to WhatsApp <ArrowRight size={17} /></button> : <form className="checkout-form" onSubmit={submitInquiry}>
          <label>Your name<input required minLength={2} maxLength={100} value={form.customerName} onChange={(event) => setForm({ ...form, customerName: event.target.value })} /></label>
          <label>WhatsApp / phone<input required type="tel" minLength={7} maxLength={30} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
          <label>Delivery address<textarea required minLength={5} maxLength={500} rows={3} value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} /></label>
          {message && <p className="form-error" role="alert">{message}</p>}
          <button className="button button-dark checkout-button" disabled={busy}>{busy ? "Sending your note..." : <>Send inquiry & open WhatsApp <ArrowRight size={17} /></>}</button>
        </form>}
        <small className="checkout-reassurance">Your inquiry is saved securely. Nothing is confirmed until the studio confirms with you.</small>
      </aside>
    </div>
  </section>;
}
