import type { Metadata } from "next";
import ProductListing from "@/app/component/product";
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
    getProducts({}),
    getCategories(),
    getBrands(),
  ]);

  return (
    <div className="pt-24 md:pt-28">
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
    </div>
  );
}