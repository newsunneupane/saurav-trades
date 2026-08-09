import { NextRequest } from "next/server";
import { getCategories, getProducts } from "@/lib/data";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim();

  if (!q) {
    return Response.json({ query: "", products: [], categories: [] });
  }

  const [products, categories] = await Promise.all([
    getProducts({ search: q, limit: 6 }),
    getCategories(),
  ]);

  const ql = q.toLowerCase();
  const catMatches = categories
    .filter((c) => c.name.toLowerCase().includes(ql))
    .slice(0, 4);

  return Response.json({
    query: q,
    products: products.map((p) => ({
      name: p.name,
      slug: p.slug,
      image: p.images?.[0] ?? "",
      price: p.price,
    })),
    categories: catMatches.map((c) => ({ name: c.name, slug: c.slug })),
  });
}