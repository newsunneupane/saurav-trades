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
    text: "A trusted name in electronics and appliances with a strong reputation for quality and service.",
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
    <section className="pt-32 sm:pt-40 pb-16 relative overflow-hidden bg-linear-to-b from-[#F0DFC2] to-[#F3EAD4]">
      <div className="ocean-blob ocean-blob-1" />
      <div className="ocean-blob ocean-blob-2" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-[#0E2A20]">About Us</h1>
          <p className="mt-4 text-lg text-[#57534e] max-w-2xl mx-auto">
            Learn more about {storeName}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start mb-16">
          <div className="bg-[#123A2B] rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-[#F3E3C5] mb-4">Who We Are</h2>
            <p className="text-[#F2E2C4] leading-relaxed mb-4">
              Welcome to <span className="font-semibold text-[#fdba74]">{storeName}</span> —
              your trusted distributor for quality electronics, home appliances, and
              everyday essentials. We are committed to bringing genuine products at
              fair prices with dependable after-sales service.
            </p>
            <p className="text-[#F2E2C4] leading-relaxed">
              From kitchen appliances and water purifiers to home electronics, our
              catalog is carefully curated to meet the needs of homes and businesses.
              Browse our categories below to explore our full range.
            </p>
            <Link
              href="/categories"
              className="mt-6 inline-flex px-6 py-3 rounded-xl text-[#0E2A20] font-semibold bg-linear-to-r from-[#fdba74] to-[#f59e0b] shadow-lg shadow-orange-900/20 hover:shadow-xl transition-all"
            >
              Browse Categories
            </Link>
          </div>

          <div className="bg-[#123A2B] rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-[#F3E3C5] mb-4">Our Mission</h2>
            <p className="text-[#F2E2C4] leading-relaxed mb-4">
              To make quality products accessible to everyone through a simple, honest,
              and dependable shopping experience.
            </p>
            <p className="text-[#F2E2C4] leading-relaxed">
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
                className="bg-[#123A2B] rounded-2xl p-6 hover:shadow-2xl hover:shadow-green-900/20 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F3E3C5]/10 text-[#fb923c] mb-4">
                  <Icon size={20} className="sm:w-6 sm:h-6" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-[#F3E3C5] mb-2">{f.title}</h3>
                <p className="text-sm text-[#EAD8B5] leading-relaxed">{f.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
