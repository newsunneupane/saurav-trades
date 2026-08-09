"use client";

import ProductListing from "./product";
import type { BrandDTO, CategoryDTO, ProductDTO } from "@/lib/types";

interface Props {
  slug: string;
  products: ProductDTO[];
  categories: CategoryDTO[];
  brands: BrandDTO[];
}

export default function CategoryPage({
  slug,
  products,
  categories,
  brands,
}: Props) {
  return (
    <ProductListing
      initialProducts={products}
      initialCategories={categories}
      initialBrands={brands}
      initialCategorySlug={slug}
      title="Products"
      subtitle="Browse our products, filter by category and brand"
      pageHeader
    />
  );
}