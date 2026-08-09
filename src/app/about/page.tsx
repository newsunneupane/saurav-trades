import type { Metadata } from "next";
import About from "@/app/component/about";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Saurav Trades — your trusted partner for quality electronics, home appliances and reliable after-sales service.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const settings = await getSettings();
  return <About settings={settings} />;
}