import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import CategoryPage from "@/app/component/category-page";
import { getBrands, getCategories, getProducts } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 600;

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getCategories();
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) return { title: "Category not found" };

  return {
    title: "Products",
    description: `Browse ${cat.name} products at Saurav Trades.`,
    alternates: { canonical: `/category/${cat.slug}` },
    openGraph: {
      title: "Products",
      description: `Browse ${cat.name} products at Saurav Trades.`,
      url: `/category/${cat.slug}`,
      type: "website",
    },
  };
}

export default async function CategoryPageRoute({ params }: Props) {
  const { slug } = await params;
  const [categories, brands] = await Promise.all([getCategories(), getBrands()]);
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) notFound();

  const products = await getProducts({ categoryId: cat._id, select: "card" });

  return (
    <div className="pt-24 md:pt-28">
      <Suspense>
        <CategoryPage
          slug={slug}
          products={products}
          categories={categories}
          brands={brands}
        />
      </Suspense>
    </div>
  );
}