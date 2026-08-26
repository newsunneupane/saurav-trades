import { ShieldCheck, Truck, BadgeCheck, Headphones } from "lucide-react";
import Link from "next/link";
import type { StoreSettings } from "@/lib/types";

const features = [
  {
    icon: BadgeCheck,
    title: "Genuine Products",
    text: "We stock original, high-quality products from trusted brands so you always get exactly what you pay for.",
  },
  {
    icon: Truck,
    title: "Fast Delivery",
    text: "Quick and reliable delivery so your purchase reaches you on time, every time.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted & Reliable",
    text: "A trusted distributor of household goods with a strong reputation for quality and service.",
  },
  {
    icon: Headphones,
    title: "After-Sales Support",
    text: "Structured after-sales support to help you with installation, service, and warranty claims.",
  },
];

export default function About({ settings }: { settings: StoreSettings }) {
  const storeName = settings.store_name || "Saurav Trades";

  return (
    <section className="pt-32 sm:pt-40 pb-16 relative overflow-hidden bg-linear-to-b from-[var(--ocean-surface-light)] to-[var(--ocean-surface-light)]">
      <div className="ocean-blob ocean-blob-1" />
      <div className="ocean-blob ocean-blob-2" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-[var(--ocean-text)]">About Us</h1>
          <p className="mt-4 text-lg text-[var(--ocean-text-secondary)] max-w-2xl mx-auto">
            Learn more about {storeName}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start mb-16">
          <div className="bg-[var(--ocean-panel-2)] rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-[var(--ocean-on-panel)] mb-4">Who We Are</h2>
            <p className="text-[var(--ocean-on-panel)] leading-relaxed mb-4">
              Welcome to <span className="font-semibold text-[var(--ocean-accent)]">{storeName}</span> —
              your trusted distributor for quality everyday household items, and
              everyday essentials. We are committed to bringing genuine products at
              fair prices with dependable after-sales service.
            </p>
            <p className="text-[var(--ocean-on-panel)] leading-relaxed">
              From kitchen and cleaning supplies to everyday home essentials, we distribute
              catalog is carefully curated to meet the needs of homes and businesses.
              Browse our categories below to explore our full range.
            </p>
            <Link
              href="/categories"
              className="mt-6 inline-flex px-6 py-3 rounded-xl text-[var(--ocean-text)] font-semibold bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] shadow-lg shadow-orange-900/20 hover:shadow-xl transition-all"
            >
              Browse Categories
            </Link>
          </div>

          <div className="bg-[var(--ocean-panel-2)] rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-[var(--ocean-on-panel)] mb-4">Our Mission</h2>
            <p className="text-[var(--ocean-on-panel)] leading-relaxed mb-4">
              To make quality products accessible to everyone through a simple, honest,
              and dependable shopping experience.
            </p>
            <p className="text-[var(--ocean-on-panel)] leading-relaxed">
              We believe in building long-term relationships with our customers through
              trust, transparency, and reliable support — whether you are shopping for
              yourself or supplying your business.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-[var(--ocean-panel-2)] rounded-2xl p-6 hover:shadow-2xl hover:shadow-green-900/20 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] text-[var(--ocean-accent)] mb-4">
                  <Icon size={20} className="sm:w-6 sm:h-6" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-[var(--ocean-on-panel)] mb-2">{f.title}</h3>
                <p className="text-sm text-[var(--ocean-on-panel-muted)] leading-relaxed">{f.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
