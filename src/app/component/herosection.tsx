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
  IconLayoutGrid,
} from "@tabler/icons-react";
import type { HeroSlide } from "@/lib/types";

interface Props {
  heroCategories?: HeroSlide[];
}

const formatCount = (n: number) => `${n} product${n === 1 ? "" : "s"}`;

export default function Hero({ heroCategories = [] }: Props) {
  const categories = heroCategories.slice(0, 8);

  if (categories.length === 0) return null;

  return (
    <section className="hero-shell relative isolate overflow-hidden pt-32 sm:pt-36 md:pt-40 pb-24 md:pb-28">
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

        {/* Categories */}
        <div className="mt-10 sm:mt-12">
          <section aria-label="Shop by category">
            <div className="flex items-end justify-between gap-3 mb-4 sm:mb-5">
              <div>
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ocean-text-secondary)] sm:text-xs">
                  <span className="size-1.5 rounded-full bg-[var(--ocean-accent)]" aria-hidden="true" />
                  Top Categories
                </span>
                <h2 className="mt-1.5 font-display text-xl font-bold text-[var(--ocean-primary)] sm:text-2xl">
                  Shop by category
                </h2>
              </div>
              <Link
                href="/categories"
                className="inline-flex shrink-0 items-center gap-1 pb-1 text-sm font-semibold text-[var(--ocean-accent-dark)] transition-colors hover:text-[var(--ocean-text)]"
              >
                View all <IconArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 sm:pt-0 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {categories.map((slide, index) => (
                <Link
                  key={slide._id}
                  href={`/category/${slide.slug}`}
                  className="group relative isolate aspect-[5/4] w-[72vw] max-w-[17rem] shrink-0 snap-start overflow-hidden rounded-3xl shadow-md ring-1 ring-[color-mix(in_srgb,var(--ocean-panel)_12%,transparent)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-2 hover:ring-[color-mix(in_srgb,var(--ocean-accent)_70%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ocean-accent)] sm:aspect-[4/3] sm:w-auto sm:max-w-none"
                >
                  {slide.image ? (
                    <Image
                      src={slide.image}
                      alt={`${slide.name} category`}
                      fill
                      priority={index === 0}
                      sizes="(max-width: 639px) 72vw, (max-width: 767px) 45vw, (max-width: 1023px) 30vw, 22vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-linear-to-br from-[var(--ocean-panel-2)] to-[var(--ocean-panel-deep)]">
                      <div
                        className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(253,186,116,0.28),transparent_45%),radial-gradient(circle_at_85%_85%,rgba(134,239,172,0.16),transparent_50%)]"
                        aria-hidden="true"
                      />
                      <IconFolder
                        size={64}
                        aria-hidden="true"
                        className="absolute -bottom-3 right-4 text-[color-mix(in_srgb,var(--ocean-on-panel)_18%,transparent)]"
                      />
                    </div>
                  )}

                  <div
                    className="absolute inset-0 bg-linear-to-t from-[color-mix(in_srgb,var(--ocean-panel-deep)_92%,transparent)] via-[color-mix(in_srgb,var(--ocean-panel-deep)_30%,transparent)] to-transparent"
                    aria-hidden="true"
                  />

                  <span
                    className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-[color-mix(in_srgb,var(--ocean-panel-2)_80%,transparent)] text-[var(--ocean-accent)] ring-1 ring-white/25 transition-all duration-300 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100"
                    aria-hidden="true"
                  >
                    <IconArrowUpRight size={16} />
                  </span>

                  <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4">
                    <h3 className="truncate text-base font-bold leading-tight text-[var(--ocean-on-panel)] drop-shadow-sm sm:text-lg">
                      {slide.name}
                    </h3>
                    <span className="mt-1.5 inline-flex items-center rounded-full bg-[color-mix(in_srgb,var(--ocean-panel-deep)_65%,transparent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ocean-accent)] ring-1 ring-white/20 sm:text-xs">
                      {formatCount(slide.count ?? 0)}
                    </span>
                  </div>
                </Link>
              ))}

              <Link
                href="/categories"
                className="group flex w-[44vw] max-w-[13rem] shrink-0 snap-start flex-col items-center justify-center gap-2.5 rounded-3xl border border-dashed border-[color-mix(in_srgb,var(--ocean-primary)_25%,transparent)] bg-[color-mix(in_srgb,var(--ocean-surface-light)_70%,transparent)] p-4 text-center transition-colors hover:border-[var(--ocean-accent-dark)] hover:bg-[color-mix(in_srgb,var(--ocean-surface-light)_90%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ocean-accent)] sm:hidden"
              >
                <span
                  className="grid size-11 place-items-center rounded-full bg-[color-mix(in_srgb,var(--ocean-panel-2)_12%,transparent)] text-[var(--ocean-accent-dark)] ring-1 ring-[color-mix(in_srgb,var(--ocean-panel-2)_15%,transparent)]"
                  aria-hidden="true"
                >
                  <IconLayoutGrid size={20} />
                </span>
                <span className="text-sm font-bold text-[var(--ocean-primary)]">
                  View all categories
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ocean-accent-dark)]">
                  See everything <IconArrowRight size={13} aria-hidden="true" />
                </span>
              </Link>
            </div>
          </section>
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
