"use client";

import Link from "next/link";
import { useState } from "react";
import { Flower2, Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/components/cart-provider";

const links = [
  ["Home", "/"],
  ["Shop", "/shop"],
  ["Roses", "/collections/roses"],
  ["Tulips", "/collections/tulips"],
  ["Lotus", "/collections/lotus"],
  ["Gajras", "/collections/gajras"],
  ["Our story", "/#about"],
  ["Contact", "/#contact"],
];

export function SiteHeader({ storeName = "Crochet Galleriaaa", logo = "" }: { storeName?: string; logo?: string }) {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="announcement">A little beauty, delivered with love <span>✿</span> Thoughtful flowers for every day</div>
      <div className="header-inner">
        <button className="icon-button mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
        <Link className="brand" href="/" aria-label={`${storeName} home`}>
          <span className={`brand-mark ${logo ? "brand-mark-custom" : ""}`} style={logo ? { backgroundImage: `url("${logo}")` } : undefined}>{!logo && <Flower2 size={26} strokeWidth={1.4} />}</span>
          <span>{storeName}<small>FLOWERS · MADE WITH HEART</small></span>
        </Link>
        <nav className={`main-nav ${open ? "nav-open" : ""}`}>
          {links.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}
        </nav>
        <Link href="/cart" className="cart-link" aria-label={`Shopping bag, ${count} items`}>
          <ShoppingBag size={20} strokeWidth={1.6} /><span className="cart-label">Bag</span><span className="cart-count">{count}</span>
        </Link>
      </div>
    </header>
  );
}
