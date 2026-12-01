import { Suspense } from "react";
import dynamic from "next/dynamic";
import HeroSection from "./component/herosection";
import ProductRail from "./component/product-rail";
import Testimonials from "./component/testimonial";
import Contact from "./component/contact";

const ProductListing = dynamic(() => import("./component/product"), {
  loading: () => <CatalogSkeleton />,
});
import {
  getBrands,
  getCategories,
  getHeroCategories,
  getProducts,
  getSettings,
} from "@/lib/data";

export const revalidate = 600;

function HeroSkeleton() {
  return (
    <section className="relative overflow-hidden pt-32 sm:pt-36 md:pt-40 pb-24 md:pb-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
        <div className="mx-auto h-12 w-64 rounded-xl bg-[color-mix(in_srgb,var(--ocean-panel-2)_20%,transparent)] animate-pulse" />
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="h-3 w-28 rounded bg-[color-mix(in_srgb,var(--ocean-panel-2)_10%,transparent)] animate-pulse" />
            <div className="h-7 w-48 rounded bg-[color-mix(in_srgb,var(--ocean-panel-2)_12%,transparent)] animate-pulse" />
          </div>
          <div className="-mx-4 flex gap-3 overflow-hidden px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:px-0 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[5/4] w-[72vw] max-w-[17rem] shrink-0 rounded-3xl bg-[color-mix(in_srgb,var(--ocean-panel-2)_10%,transparent)] animate-pulse sm:aspect-[4/3] sm:w-auto sm:max-w-none"
              />
            ))}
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
          <div className="h-7 w-48 rounded bg-[color-mix(in_srgb,var(--ocean-panel-2)_15%,transparent)] animate-pulse" />
          <div className="h-4 w-64 rounded bg-[color-mix(in_srgb,var(--ocean-panel-2)_10%,transparent)] animate-pulse" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-white bg-[var(--ocean-surface-light)] shadow-md shadow-[color-mix(in_srgb,var(--ocean-panel-deep)_5%,transparent)] p-3 sm:p-4"
            >
              <div className="aspect-square w-full rounded-xl bg-[var(--ocean-surface-light)] animate-pulse" />
              <div className="mt-4 space-y-2">
                <div className="h-4 w-full rounded bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] animate-pulse" />
                <div className="h-6 w-1/3 rounded bg-[color-mix(in_srgb,var(--ocean-accent-dark)_25%,transparent)] animate-pulse" />
              </div>
              <div className="mt-4 h-10 rounded-xl bg-[color-mix(in_srgb,var(--ocean-accent)_40%,transparent)] animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CatalogSkeleton() {
  return (
    <section className="py-16 bg-linear-to-b from-[var(--ocean-surface-light)] to-[var(--ocean-surface-light)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 lg:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] bg-linear-to-b from-[var(--ocean-surface-light)] to-[var(--ocean-surface)] p-3 sm:p-4"
            >
              <div className="aspect-square w-full rounded-xl bg-[var(--ocean-surface-light)] animate-pulse" />
              <div className="mt-4 space-y-2">
                <div className="h-4 w-full rounded bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] animate-pulse" />
                <div className="h-4 w-2/3 rounded bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] animate-pulse" />
                <div className="h-6 w-1/3 rounded bg-[color-mix(in_srgb,var(--ocean-accent-dark)_25%,transparent)] animate-pulse" />
              </div>
              <div className="mt-4 h-10 rounded-xl bg-[color-mix(in_srgb,var(--ocean-accent)_40%,transparent)] animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

async function HeroAsync() {
  const heroCategories = await getHeroCategories();
  return <HeroSection heroCategories={heroCategories} />;
}

async function RecommendedAsync() {
  const [featured, newest] = await Promise.all([
    getProducts({ featured: true, limit: 8, select: "card" }),
    getProducts({ limit: 8, select: "card" }),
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
      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogAsync />
      </Suspense>
      <Suspense fallback={<RailSkeleton />}>
        <RecommendedAsync />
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
