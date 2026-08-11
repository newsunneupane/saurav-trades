import { Suspense } from "react";
import HeroSection from "./component/herosection";
import ProductListing from "./component/product";
import ProductRail from "./component/product-rail";
import Testimonials from "./component/testimonial";
import Contact from "./component/contact";
import {
  getBrands,
  getCategories,
  getHeroBrands,
  getHeroCategories,
  getProducts,
  getSettings,
} from "@/lib/data";

export const revalidate = 600;

function HeroSkeleton() {
  return (
    <section className="relative overflow-hidden pt-32 sm:pt-36 md:pt-40 pb-24 md:pb-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
        <div className="mx-auto h-12 w-64 rounded-xl bg-[#123A2B]/20 animate-pulse" />
        <div className="space-y-10">
          <div className="space-y-3">
            <div className="h-4 w-32 rounded bg-[#123A2B]/10 animate-pulse" />
            <div className="flex gap-4 overflow-hidden">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-44 w-56 sm:w-72 shrink-0 rounded-3xl bg-[#123A2B]/10 animate-pulse"
                />
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <div className="h-4 w-32 rounded bg-[#123A2B]/10 animate-pulse" />
            <div className="flex gap-4 overflow-hidden">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-24 w-40 sm:w-48 shrink-0 rounded-2xl bg-[#123A2B]/10 animate-pulse"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function RailSkeleton() {
  return (
    <section className="py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-5 sm:mb-7 space-y-2">
          <div className="h-7 w-48 rounded bg-[#123A2B]/15 animate-pulse" />
          <div className="h-4 w-64 rounded bg-[#123A2B]/10 animate-pulse" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-white/10 bg-linear-to-b from-[#123A2B]/70 to-[#0E2A20]/70 p-3 sm:p-4"
            >
              <div className="aspect-square w-full rounded-xl bg-[#F3E3C5]/10 animate-pulse" />
              <div className="mt-4 space-y-2">
                <div className="h-4 w-full rounded bg-[#F3E3C5]/10 animate-pulse" />
                <div className="h-6 w-1/3 rounded bg-[#F3E3C5]/20 animate-pulse" />
              </div>
              <div className="mt-4 h-10 rounded-xl bg-[#F3E3C5]/10 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CatalogSkeleton() {
  return (
    <section className="py-16 bg-linear-to-b from-[#F0DFC2] to-[#F3EAD4]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 lg:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-white/10 bg-linear-to-b from-[#123A2B]/70 to-[#0E2A20]/70 p-3 sm:p-4"
            >
              <div className="aspect-square w-full rounded-xl bg-[#F3E3C5]/10 animate-pulse" />
              <div className="mt-4 space-y-2">
                <div className="h-4 w-full rounded bg-[#F3E3C5]/10 animate-pulse" />
                <div className="h-4 w-2/3 rounded bg-[#F3E3C5]/10 animate-pulse" />
                <div className="h-6 w-1/3 rounded bg-[#F3E3C5]/20 animate-pulse" />
              </div>
              <div className="mt-4 h-10 rounded-xl bg-[#F3E3C5]/10 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

async function HeroAsync() {
  const [heroCategories, heroBrands] = await Promise.all([
    getHeroCategories(),
    getHeroBrands(),
  ]);
  return <HeroSection heroCategories={heroCategories} heroBrands={heroBrands} />;
}

async function RecommendedAsync() {
  const [featured, newest] = await Promise.all([
    getProducts({ featured: true, limit: 8 }),
    getProducts({ limit: 8 }),
  ]);
  const recommended = featured.length > 0 ? featured : newest;
  return (
    <ProductRail
      title="Recommended for you"
      subtitle="Hand-picked products, just for you"
      products={recommended}
    />
  );
}

async function CatalogAsync() {
  const [categories, brands] = await Promise.all([
    getCategories(),
    getBrands(),
  ]);
  return <ProductListing initialCategories={categories} initialBrands={brands} />;
}

async function ContactAsync() {
  const settings = await getSettings();
  return <Contact settings={settings} />;
}

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <Suspense fallback={<HeroSkeleton />}>
        <HeroAsync />
      </Suspense>
      <Suspense fallback={<RailSkeleton />}>
        <RecommendedAsync />
      </Suspense>
      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogAsync />
      </Suspense>
      <Suspense fallback={null}>
        <Testimonials />
      </Suspense>
      <Suspense fallback={null}>
        <ContactAsync />
      </Suspense>
    </div>
  );
}
