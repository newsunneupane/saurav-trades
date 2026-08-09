import Image from "next/image";
import Link from "next/link";
import {
  IconSparkles,
  IconFolder,
  IconBuildingStore,
  IconArrowRight,
  IconArrowUpRight,
  IconShoppingBag,
} from "@tabler/icons-react";
import type { BrandDTO, HeroSlide } from "@/lib/types";

interface Props {
  heroCategories?: HeroSlide[];
  heroBrands?: BrandDTO[];
}

const formatCount = (n: number) => `${n} product${n === 1 ? "" : "s"}`;

export default function Hero({ heroCategories = [], heroBrands = [] }: Props) {
  const categories = heroCategories.slice(0, 8);
  const brands = heroBrands.slice(0, 8);

  if (categories.length === 0 && brands.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-[#F0DFC2] to-[#F3EAD4] pt-32 sm:pt-36 md:pt-40 pb-16 md:pb-20">
      <div className="ocean-blob ocean-blob-1 opacity-30" aria-hidden="true" />
      <div className="ocean-blob ocean-blob-2 opacity-20" aria-hidden="true" />
      <div className="ocean-blob ocean-blob-3 opacity-15" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <p className="inline-flex items-center gap-2 rounded-full glass-light ocean-glow-sm px-4 py-1.5 sm:py-2">
            <IconSparkles size={15} className="text-[#fdba74]" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-semibold text-[#0E2A20]">
              Genuine Products ..
            </span>
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl md:text-6xl font-bold leading-tight text-[#0E2A20]">
            Welcome to Saurav Trades
          </h1>
          <p className="mx-auto mt-3 sm:mt-4 text-base sm:text-lg text-[#57534e] max-w-xl">
            Shop authentic products from the brands you trust.
          </p>
          <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-[#fdba74] to-[#f59e0b] px-6 py-3 text-sm font-semibold text-[#0E2A20] shadow-lg shadow-orange-900/20 transition-all duration-300 hover:shadow-xl active:scale-95"
            >
              <IconShoppingBag size={18} aria-hidden="true" />
              Browse Products
              <IconArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 rounded-full glass-light px-6 py-3 text-sm font-semibold text-[#0E2A20] ring-1 ring-[#0E2A20]/15 transition-all duration-300 hover:shadow-xl hover:text-[#b45309] active:scale-95"
            >
              View Categories
              <IconArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Panels */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
          {/* Categories panel */}
          <section
            aria-label="Shop by category"
            className={brands.length === 0 ? "lg:col-span-2" : ""}
          >
            <div className="flex items-end justify-between gap-3 mb-4 sm:mb-5">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#123A2B] text-[#fdba74] shadow-md shadow-[#0E2A20]/20">
                  <IconFolder size={20} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0E2A20]">
                    Shop by Category
                  </h2>
                  <p className="text-xs sm:text-sm text-[#57534e]">Find what you need, fast</p>
                </div>
              </div>
              <Link
                href="/categories"
                className="shrink-0 inline-flex items-center gap-1 text-sm font-semibold text-[#b45309] hover:text-[#0E2A20] transition-colors"
              >
                View all <IconArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-5">
              {categories.map((slide) => (
                <Link
                  key={slide._id}
                  href={`/category/${slide.slug}`}
                  className="group relative block aspect-[4/3] overflow-hidden rounded-3xl shadow-md ring-1 ring-[#0E2A20]/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-[#fdba74]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fdba74]"
                >
                  {slide.image ? (
                    <>
                      <Image
                        src={slide.image}
                        alt={`${slide.name} category`}
                        fill
                        sizes="(max-width: 1024px) 50vw, 320px"
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div
                        className="absolute inset-0 bg-linear-to-t from-[#0A1F16]/85 via-[#0A1F16]/25 to-transparent"
                        aria-hidden="true"
                      />
                    </>
                  ) : (
                    <div className="absolute inset-0 bg-linear-to-br from-[#123A2B] to-[#0A1F16]">
                      <div
                        className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(253,186,116,0.28),transparent_45%),radial-gradient(circle_at_85%_85%,rgba(134,239,172,0.16),transparent_50%)]"
                        aria-hidden="true"
                      />
                      <IconFolder
                        size={64}
                        aria-hidden="true"
                        className="absolute right-4 -bottom-3 text-[#F3E3C5]/20"
                      />
                    </div>
                  )}

                  <span
                    className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/15 text-[#fdba74] ring-1 ring-white/25 backdrop-blur transition-all duration-300 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                    aria-hidden="true"
                  >
                    <IconArrowUpRight size={16} />
                  </span>

                  <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                    <h3 className="text-base sm:text-xl font-bold text-[#F3E3C5] drop-shadow-sm">
                      {slide.name}
                    </h3>
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-[#fdba74] ring-1 ring-white/20 backdrop-blur">
                      {formatCount(slide.count ?? 0)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Brands panel */}
          <section
            aria-label="Trusted brands"
            className={categories.length === 0 ? "lg:col-span-2" : ""}
          >
            <div className="flex items-end justify-between gap-3 mb-4 sm:mb-5">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#123A2B] text-[#fdba74] shadow-md shadow-[#0E2A20]/20">
                  <IconBuildingStore size={20} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0E2A20]">
                    Trusted Brands
                  </h2>
                  <p className="text-xs sm:text-sm text-[#57534e]">Genuine products, quality names</p>
                </div>
              </div>
              <Link
                href="/search"
                className="shrink-0 inline-flex items-center gap-1 text-sm font-semibold text-[#b45309] hover:text-[#0E2A20] transition-colors"
              >
                View all <IconArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-5">
              {brands.map((b) => (
                <Link
                  key={b._id}
                  href={`/search?brand=${encodeURIComponent(b.slug)}`}
                  className="group flex flex-col items-center justify-center gap-2 rounded-2xl bg-[#F3EAD4]/90 px-3 py-4 sm:py-5 text-center ring-1 ring-[#0E2A20]/10 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:ring-[#fdba74]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fdba74]"
                >
                  {b.logo ? (
                    <div className="relative h-12 w-full max-w-[7rem]">
                      <Image
                        src={b.logo}
                        alt={`${b.name} logo`}
                        fill
                        sizes="112px"
                        className="object-contain"
                      />
                    </div>
                  ) : (
                    <span
                      className="flex h-12 w-12 items-center justify-center rounded-full bg-linear-to-br from-[#fdba74] to-[#f59e0b] text-xl font-bold text-[#0E2A20] shadow-md shadow-orange-900/20"
                      aria-hidden="true"
                    >
                      {b.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="mt-1 text-sm font-semibold text-[#1c332a]">{b.name}</span>
                  <span className="text-xs text-[#78716c]">
                    {b.productCount ?? 0} products
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}