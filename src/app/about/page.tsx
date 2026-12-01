import type { Metadata } from "next";
import About from "@/app/component/about";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Saurav Trades — your trusted distributor of everyday household goods, supplying shops and sellers.",
  alternates: { canonical: "/about" },
};

export const revalidate = 600;

export default async function AboutPage() {
  const settings = await getSettings();
  return <About settings={settings} />;
}