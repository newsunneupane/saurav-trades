import type { Metadata } from "next";
import Contact from "@/app/component/contact";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with Saurav Trades for distributorship and bulk-order queries.",
  alternates: { canonical: "/contact" },
};

export const revalidate = 600;

export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <div className="pt-24 sm:pt-28">
      <Contact settings={settings} />
    </div>
  );
}