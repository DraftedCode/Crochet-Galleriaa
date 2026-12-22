import Link from "next/link";
import { Camera, Flower2, Mail, MessageCircle } from "lucide-react";

type FooterSettings = { storeName?: string; whatsappNumber?: string; contactEmail?: string; instagramUrl?: string; facebookUrl?: string; logo?: string };

export function SiteFooter({ settings }: { settings?: FooterSettings | null }) {
  const whatsapp = settings?.whatsappNumber ? `https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}` : null;
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="brand footer-logo" href="/"><span className={`brand-mark ${settings?.logo ? "brand-mark-custom" : ""}`} style={settings?.logo ? { backgroundImage: `url("${settings.logo}")` } : undefined}>{!settings?.logo && <Flower2 size={25} />}</span><span>{settings?.storeName || "Crochet Galleriaaa"}<small>FLOWERS · MADE WITH HEART</small></span></Link>
          <p>Beautiful crochet flowers, handcrafted with care and made to be treasured.</p>
        </div>
        <div><h3>Explore</h3><Link href="/shop">The flower shop</Link><Link href="/collections/roses">Crochet roses</Link><Link href="/collections/tulips">Crochet tulips</Link><Link href="/collections/gajras">Handmade gajras</Link></div>
        <div><h3>Say hello</h3>
          {whatsapp && <a href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp us</a>}
          {settings?.contactEmail && <a href={`mailto:${settings.contactEmail}`}><Mail size={16} /> {settings.contactEmail}</a>}
          {settings?.instagramUrl && <a href={settings.instagramUrl} target="_blank" rel="noreferrer"><Camera size={16} /> Instagram</a>}
          {settings?.facebookUrl && <a href={settings.facebookUrl} target="_blank" rel="noreferrer">Facebook</a>}
          <Link href="/admin/login">Studio login</Link>
        </div>
        <div className="footer-note"><span>✳</span><p>Looped by hand.<br />Made with love.<br />Delivered with care.</p></div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} {settings?.storeName || "Crochet Galleriaaa"}. All flowers reserved.</span><span>Made for moments that matter <span className="footer-heart">♥</span></span></div>
    </footer>
  );
}
