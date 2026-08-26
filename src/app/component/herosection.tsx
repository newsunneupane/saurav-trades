import Image from "next/image";
import Link from "next/link";
import {
  IconFolder,
  IconArrowRight,
  IconArrowUpRight,
  IconShoppingBag,
  IconTruck,
  IconShieldCheck,
  IconHeadphones,
} from "@tabler/icons-react";
import type { BrandDTO, HeroSlide } from "@/lib/types";
import { Marquee } from "@/components/ui/marquee";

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
    <section className="relative isolate overflow-hidden pt-32 sm:pt-36 md:pt-40 pb-24 md:pb-28">
      <div className="hero-glow" aria-hidden="true" />
      <div className="hero-texture" aria-hidden="true" />
      <div className="ocean-blob ocean-blob-1 opacity-30" aria-hidden="true" />
      <div className="ocean-blob ocean-blob-2 opacity-20" aria-hidden="true" />
      <div className="ocean-blob ocean-blob-3 opacity-15" aria-hidden="true" />
      <div className="ocean-blob ocean-blob-4" aria-hidden="true" />
      <div className="hero-corner hero-corner-1" aria-hidden="true" />
      <div className="hero-corner hero-corner-2" aria-hidden="true" />
      <div className="hero-bottom-green" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-2 rounded-full glass-light px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ocean-text-secondary)] ring-1 ring-[var(--ocean-border)]">
            <span className="size-2 rounded-full bg-[var(--ocean-accent)]" aria-hidden="true" />
            Trusted distributor of daily-need goods
          </span>

          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] text-[var(--ocean-primary)] sm:text-5xl md:text-6xl">
            Everyday essentials,{" "}
            <span className="text-[var(--ocean-accent-dark)]">supplied</span> with care
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base text-[var(--ocean-text-secondary)] sm:text-lg">
            Saurav Trades is a distributor of everyday household items —
            supplying shops and sellers with quality products and reliable
            delivery.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] px-6 py-3 text-sm font-semibold text-[var(--ocean-primary)] shadow-lg shadow-orange-900/20 transition-all duration-300 hover:shadow-xl active:scale-95"
            >
              <IconShoppingBag size={18} aria-hidden="true" />
              Browse Catalog
              <IconArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 rounded-full glass-light px-6 py-3 text-sm font-semibold text-[var(--ocean-primary)] ring-1 ring-[var(--ocean-border)] transition-all duration-300 hover:shadow-xl hover:text-[var(--ocean-accent-dark)] active:scale-95"
            >
              View Categories
              <IconArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <ul className="mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {[
              { icon: IconTruck, label: "Reliable delivery" },
              { icon: IconShieldCheck, label: "Quality assured" },
              { icon: IconHeadphones, label: "Dedicated support" },
            ].map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-2 rounded-full glass-light px-4 py-2 text-sm font-medium text-[var(--ocean-text)] ring-1 ring-[var(--ocean-border)]"
              >
                <Icon size={18} className="text-[var(--ocean-accent-dark)]" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        {/* Panels */}
        <div className="mt-5 sm:mt-7 space-y-10 sm:space-y-14">
          {/* Categories panel */}
          <section aria-label="Shop by category">
            <div className="flex items-center justify-between gap-3 mb-3 sm:mb-4">
              <h2 className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[var(--ocean-text-secondary)]">
                Top Categories
              </h2>
              <Link
                href="/categories"
                className="shrink-0 inline-flex items-center gap-1 text-sm font-semibold text-[var(--ocean-accent-dark)] hover:text-[var(--ocean-text)] transition-colors"
              >
                View all <IconArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="marquee-fade relative">
              <Marquee
                pauseOnHover
                className="[--duration:45s] [--gap:0px] p-0"
              >
                {categories.map((slide, index) => (
                  <Link
                    key={slide._id}
                    href={`/category/${slide.slug}`}
                    className="group relative block aspect-[4/3] w-56 sm:w-72 shrink-0 mr-3 sm:mr-5 overflow-hidden rounded-3xl shadow-md ring-1 ring-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-[color-mix(in_srgb,var(--ocean-accent)_60%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ocean-accent)]"
                  >
                    {slide.image ? (
                      <>
                        <Image
                          src={slide.image}
                          alt={`${slide.name} category`}
                          fill
                          priority={index === 0}
                          sizes="(max-width: 640px) 224px, 288px"
                          className="object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div
                          className="absolute inset-0 bg-linear-to-t from-[color-mix(in_srgb,var(--ocean-panel-deep)_85%,transparent)] via-[color-mix(in_srgb,var(--ocean-panel-deep)_25%,transparent)] to-transparent"
                          aria-hidden="true"
                        />
                      </>
                    ) : (
                      <div className="absolute inset-0 bg-linear-to-br from-[var(--ocean-panel-2)] to-[var(--ocean-panel-deep)]">
                        <div
                          className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(253,186,116,0.28),transparent_45%),radial-gradient(circle_at_85%_85%,rgba(134,239,172,0.16),transparent_50%)]"
                          aria-hidden="true"
                        />
                        <IconFolder
                          size={64}
                          aria-hidden="true"
                          className="absolute right-4 -bottom-3 text-[color-mix(in_srgb,var(--ocean-on-panel)_20%,transparent)]"
                        />
                      </div>
                    )}

                    <span
                      className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-[color-mix(in_srgb,var(--ocean-panel-2)_80%,transparent)] text-[var(--ocean-accent)] ring-1 ring-white/25 transition-all duration-300 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                      aria-hidden="true"
                    >
                      <IconArrowUpRight size={16} />
                    </span>

                    <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                      <h3 className="text-base sm:text-xl font-bold text-[var(--ocean-on-panel)] drop-shadow-sm">
                        {slide.name}
                      </h3>
                      <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--ocean-panel-deep)_60%,transparent)] px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-[var(--ocean-accent)] ring-1 ring-white/20">
                        {formatCount(slide.count ?? 0)}
                      </span>
                    </div>
                  </Link>
                ))}
              </Marquee>
            </div>
          </section>

          {/* Brands panel */}
          {brands.length > 0 && (
            <section aria-label="Trusted brands">
              <div className="flex items-center justify-between gap-3 mb-3 sm:mb-4">
                <h2 className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[var(--ocean-text-secondary)]">
                  Top Brands
                </h2>
                <Link
                  href="/search"
                  className="shrink-0 inline-flex items-center gap-1 text-sm font-semibold text-[var(--ocean-accent-dark)] hover:text-[var(--ocean-text)] transition-colors"
                >
                  View all <IconArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>

              <div className="marquee-fade relative">
                <Marquee
                  pauseOnHover
                  className="[--duration:45s] [--gap:0px] p-0"
                >
                  {brands.map((b, index) => (
                    <Link
                      key={b._id}
                      href={`/search?brand=${encodeURIComponent(b.slug)}`}
                      className="group flex w-40 sm:w-48 shrink-0 mr-3 sm:mr-5 flex-col items-center justify-center gap-2 rounded-2xl bg-[color-mix(in_srgb,var(--ocean-surface-light)_90%,transparent)] px-3 py-4 sm:py-5 text-center ring-1 ring-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:ring-[color-mix(in_srgb,var(--ocean-accent)_70%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ocean-accent)]"
                    >
                      {b.logo ? (
                        <div className="relative h-12 w-full max-w-[7rem]">
                          <Image
                            src={b.logo}
                            alt={`${b.name} logo`}
                            fill
                            priority={index === 0}
                            sizes="112px"
                            className="object-contain"
                          />
                        </div>
                      ) : (
                        <span
                          className="flex h-12 w-12 items-center justify-center rounded-full bg-linear-to-br from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] text-xl font-bold text-[var(--ocean-text)] shadow-md shadow-orange-900/20"
                          aria-hidden="true"
                        >
                          {b.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                      <span className="mt-1 text-sm font-semibold text-[var(--ocean-text)]">{b.name}</span>
                      <span className="text-xs text-[var(--ocean-text-muted)]">
                        {b.productCount ?? 0} products
                      </span>
                    </Link>
                  ))}
                </Marquee>
              </div>
            </section>
          )}
        </div>
      </div>

      <div className="hero-wave" aria-hidden="true">
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="hero-wave-fill" x1="0" y1="0" x2="1440" y2="1440">
              <stop offset="0%" stopColor="#F2E2C6" />
              <stop offset="50%" stopColor="#F0DFC2" />
              <stop offset="100%" stopColor="#F3EAD4" />
            </linearGradient>
          </defs>
          <path
            d="M0,56 C240,72 480,76 720,56 C960,36 1200,20 1440,42 L1440,72 L0,72 Z"
            fill="url(#hero-wave-fill)"
          />
        </svg>
      </div>
    </section>
  );
}