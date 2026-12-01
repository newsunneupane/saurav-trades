import type { Metadata, Viewport } from "next";
import { Fraunces } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["600", "700"],
  display: "swap",
});
import Header from "./component/layout/header";
import Footer from "./component/layout/footer";
import ScrollToTop from "./component/layout/scroll-to-top";
import { CartProvider } from "./component/cartContext";
import { getCategories, getSettings } from "@/lib/data";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://saurav-trades.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Saurav Trades —  Store",
    template: "%s | Saurav Trades",
  },
  description:
    "Saurav Trades — quality goods, after-sales service. Browse our catalog, filter by category and brand, and order easily.",
  keywords: [
    "distributor",
    "household goods supplier",
    "daily essentials",
    "shop supplies",
    "Saurav Trades",
    "kitchen and cleaning",
  ],
  authors: [{ name: "Saurav Trades" }],
  openGraph: {
    type: "website",
    siteName: "Saurav Trades",
    title: "Saurav Trades — Goods Store",
      description:
        "Saurav Trades is a distributor of everyday household items, supplying shops and sellers with reliable delivery.",
    url: SITE_URL,
    images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: "Saurav Trades" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Saurav Trades — Goods Store",
      description:
        "Saurav Trades is a distributor of everyday household items, supplying shops and sellers.",
    images: [`${SITE_URL}/og.png`],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/",
  },
};

export const viewport: Viewport = {
  themeColor: "#EAD9B5",
  width: "device-width",
  initialScale: 1,
};

export const revalidate = 600;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [categories, settings] = await Promise.all([
    getCategories(),
    getSettings(),
  ]);

  return (
    <html lang="en" className="overflow-x-hidden">
      <body className={`${fraunces.variable} overflow-x-hidden w-full`}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#0E2A20] focus:text-[#F3E3C5] focus:font-semibold"
        >
          Skip to main content
        </a>
        <CartProvider>
          <Header categories={categories} />
          <main id="main">{children}</main>
          <Footer categories={categories} settings={settings} />
          <ScrollToTop />
        </CartProvider>
      </body>
    </html>
  );
}
