"use client";

import Link from "next/link";
import ProductCard from "./product-card";
import type { ProductDTO } from "@/lib/types";

interface Props {
  title: string;
  subtitle?: string;
  products: ProductDTO[];
  viewAllHref?: string;
}

export default function ProductRail({ title, subtitle, products, viewAllHref }: Props) {
  if (!products || products.length === 0) return null;

  return (
    <section className="relative py-10 sm:py-14 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
        <div className="flex items-end justify-between gap-3 mb-5 sm:mb-7">
          <div>
            <h2 className="text-xl sm:text-3xl font-bold text-[var(--ocean-text)]">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-[var(--ocean-text-secondary)]">{subtitle}</p>}
          </div>
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="shrink-0 text-sm sm:text-base font-semibold text-[var(--ocean-accent-dark)] hover:text-[var(--ocean-text)] transition-colors"
            >
              View all
            </Link>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} variant="recommended" />
          ))}
        </div>
      </div>
    </section>
  );
}