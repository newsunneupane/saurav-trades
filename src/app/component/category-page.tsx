"use client";

import ProductListing from "./product";
import Breadcrumbs from "./layout/breadcrumbs";
import type { BrandDTO, CategoryDTO, ProductDTO } from "@/lib/types";

interface Props {
  slug: string;
  products: ProductDTO[];
  categories: CategoryDTO[];
  brands: BrandDTO[];
}

function buildCategoryPath(categories: CategoryDTO[], slug: string) {
  const byId = new Map(categories.map((c) => [c._id, c]));
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const chain: CategoryDTO[] = [];
  let cursor: CategoryDTO | null | undefined = bySlug.get(slug);
  while (cursor) {
    chain.unshift(cursor);
    cursor = cursor.parentId ? byId.get(cursor.parentId) : null;
  }
  return chain;
}

export default function CategoryPage({
  slug,
  products,
  categories,
  brands,
}: Props) {
  const chain = buildCategoryPath(categories, slug);
  const crumbs = [
    { label: "Home", href: "/" },
    ...chain.map((c) => ({ label: c.name, href: `/category/${c.slug}` })),
  ];

  return (
    <div className="pt-24 md:pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pb-2">
        <Breadcrumbs items={crumbs} />
      </div>
      <ProductListing
        initialProducts={products}
        initialCategories={categories}
        initialBrands={brands}
        initialCategorySlug={slug}
        title="Products"
        subtitle="Browse our products, filter by category and brand"
        pageHeader
      />
    </div>
  );
}
