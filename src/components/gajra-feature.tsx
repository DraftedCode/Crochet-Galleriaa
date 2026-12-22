"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowUpRight, Flower2 } from "lucide-react";

const GajraScene = dynamic(() => import("@/components/gajra-scene").then((module) => module.GajraScene), {
  ssr: false,
  loading: () => <div className="gajra-loading"><Flower2 size={54} strokeWidth={1} /><span>Looping soft yarn into petals...</span></div>,
});

export function GajraFeature({ whatsappNumber }: { whatsappNumber: string }) {
  const href = whatsappNumber ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent("Hello! I'd love to order a handcrafted crochet jasmine gajra. Please share today's designs and availability.")}` : "/collections/gajras";
  return (
    <section className="gajra-feature">
      <span className="crochet-texture gajra-crochet-texture" aria-hidden="true" />
      <div className="gajra-text">
        <span className="eyebrow"><span /> A LITTLE PIECE OF TRADITION <span /></span>
        <h2>Crocheted<br />with <em>love.</em></h2>
        <span className="gajra-rule" />
        <p className="gajra-lead">Traditional beauty, stitched to last.</p>
        <p>Each jasmine gajra is crocheted by hand, petal by petal. Soft, delicate and made to be part of your most beautiful days.</p>
        <Link href={href} target={whatsappNumber ? "_blank" : undefined} className="button button-dark">Order your gajra <ArrowUpRight size={17} /></Link>
        <span className="gajra-signoff">CROCHETED PETAL BY PETAL · MADE TO LAST</span>
      </div>
      <GajraScene />
      <div className="gajra-side-note">A LITTLE BEAUTY, WOVEN BY HAND · A LITTLE BEAUTY, WOVEN BY HAND</div>
    </section>
  );
}
