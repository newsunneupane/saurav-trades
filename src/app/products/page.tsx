import type { Metadata } from "next";
import { Suspense } from "react";
import ProductListing from "@/app/component/product";
import Breadcrumbs from "@/app/component/layout/breadcrumbs";
import { getBrands, getCategories, getProducts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Products",
  description:
    "Browse all products at Saurav Trades. Filter by category, brand and price.",
  alternates: { canonical: "/products" },
};

export const revalidate = 600;

export default async function ProductsPage() {
  const [products, categories, brands] = await Promise.all([
    getProducts({ select: "card" }),
    getCategories(),
    getBrands(),
  ]);

  return (
    <div className="pt-24 md:pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pb-2">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Products" }]} />
      </div>
      <Suspense>
        <ProductListing
          initialProducts={products}
          initialCategories={categories}
          initialBrands={brands}
          pageHeader
          title="All Products"
          subtitle={`${products.length} ${
            products.length === 1 ? "product" : "products"
          } available`}
        />
      </Suspense>
    </div>
  );
}
