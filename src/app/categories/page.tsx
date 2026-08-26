import type { Metadata } from "next";
import CategoriesList from "@/app/component/categories-list";
import { getCategories } from "@/lib/data";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Browse everyday household items by category at Saurav Trades — your distribution partner.",
  alternates: { canonical: "/categories" },
};

export const revalidate = 600;

export default async function CategoriesPage() {
  const categories = await getCategories();
  return <CategoriesList initialCategories={categories} />;
}