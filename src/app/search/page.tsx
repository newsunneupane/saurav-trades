import type { Metadata } from "next";
import { Suspense } from "react";
import ProductListing from "@/app/component/product";
import Breadcrumbs from "@/app/component/layout/breadcrumbs";
import { getBrands, getCategories, getProducts } from "@/lib/data";

type Props = { searchParams: Promise<{ q?: string; cat?: string; min?: string; max?: string; brand?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  const query = (q || "").trim();
  return {
    title: query ? `Search: ${query}` : "Search",
    description: query
      ? `Search results for "${query}" at Saurav Trades.`
      : "Search products at Saurav Trades.",
    robots: { index: false, follow: true },
    alternates: { canonical: "/search" },
  };
}

export default async function SearchPage({ searchParams }: Props) {
  const { q, cat, min, max, brand } = await searchParams;
  const query = (q || "").trim();

  const [products, categories, brands] = await Promise.all([
    getProducts({ search: query || undefined, select: "card" }),
    getCategories(),
    getBrands(),
  ]);

  const category = cat ? categories.find((c) => c.slug === cat) || null : null;
  const brandSlugs = brand
    ? brand
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  const priceMin = min && /^\d+(\.\d+)?$/.test(min) ? min : undefined;
  const priceMax = max && /^\d+(\.\d+)?$/.test(max) ? max : undefined;
  const count = query
    ? products.filter((p) =>
        p.name.toLowerCase().includes(query.toLowerCase())
      ).length
    : products.length;

  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Search", href: "/search" },
    ...(query ? [{ label: query }] : []),
  ];

  return (
    <div className="pt-24 md:pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pb-2">
        <Breadcrumbs items={crumbs} />
      </div>
      <Suspense>
        <ProductListing
          initialProducts={products}
          initialCategories={categories}
          initialBrands={brands}
          initialCategorySlug={category?.slug}
          initialBrandSlugs={brandSlugs}
          initialPriceMin={priceMin}
          initialPriceMax={priceMax}
          initialSearchQuery={query}
          pageHeader
          title={query ? `Results for "${query}"` : "Search products"}
          subtitle={
            query
              ? `${count} ${count === 1 ? "product" : "products"} found${
                  category ? ` · in ${category.name}` : ""
                }`
              : "Type a query above to search our catalog"
          }
        />
      </Suspense>
    </div>
  );
}
