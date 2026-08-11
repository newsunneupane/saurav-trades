import { NextRequest } from "next/server";
import { getCategories, getProducts } from "@/lib/data";

const SUGGEST_LIMIT = 6;

function simpleSuggestion(p: {
  name: string;
  slug: string;
  images: string[];
  price: number;
}) {
  return {
    name: p.name,
    slug: p.slug,
    image: p.images?.[0] ?? "",
    price: p.price,
  };
}

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim();

  if (!q) {
    return Response.json({ query: "", products: [], categories: [] });
  }

  const [products, categories] = await Promise.all([
    getProducts({}),
    getCategories(),
  ]);

  const ql = q.toLowerCase();

  const nameMatches = products.filter((p) =>
    p.name.toLowerCase().includes(ql)
  );
  let matched = nameMatches;

  if (nameMatches.length < SUGGEST_LIMIT) {
    const matchedIds = new Set(nameMatches.map((p) => p._id));
    const brandMatches = products.filter(
      (p) => !matchedIds.has(p._id) && !!p.brand && p.brand.name.toLowerCase().includes(ql)
    );
    matched = [...nameMatches, ...brandMatches];
  }

  const catMatches = categories
    .filter((c) => c.name.toLowerCase().includes(ql))
    .slice(0, 4);

  return Response.json({
    query: q,
    products: matched.slice(0, SUGGEST_LIMIT).map(simpleSuggestion),
    categories: catMatches.map((c) => ({ name: c.name, slug: c.slug })),
  });
}