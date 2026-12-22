import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/cart-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getStoreSettings } from "@/lib/store";

export const metadata: Metadata = {
  ...(process.env.NEXT_PUBLIC_SITE_URL ? { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL) } : {}),
  title: { default: "Crochet Galleriaaa — Flowers, made with heart", template: "%s | Crochet Galleriaaa" },
  description: "Beautiful crochet flowers, handcrafted gajras and unforgettable floral moments. Lovingly stitched in Pakistan.",
  openGraph: {
    title: "Crochet Galleriaaa — Flowers, made with heart",
    description: "Thoughtful crochet flowers for every beautiful moment.",
    type: "website",
    images: ["https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=85"],
  },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  let settings = null;
  try {
    settings = await getStoreSettings();
  } catch (error) {
    console.error("Could not load store settings. Check the database connection.", error);
  }
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <SiteHeader storeName={settings?.storeName} logo={settings?.logo} />
          <main>{children}</main>
          <SiteFooter settings={settings} />
        </CartProvider>
      </body>
    </html>
  );
}
