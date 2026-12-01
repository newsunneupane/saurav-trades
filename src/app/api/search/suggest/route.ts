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
    return Response.json(
      { query: "", products: [], categories: [] },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } }
    );
  }

  const [nameMatches, categories] = await Promise.all([
    getProducts({ search: q, select: "card", limit: SUGGEST_LIMIT }),
    getCategories(),
  ]);

  const ql = q.toLowerCase();
  let matched = nameMatches;

  if (nameMatches.length < SUGGEST_LIMIT) {
    // Fallback: brand-name match for queries that don't hit product names.
    const all = await getProducts({ select: "card" });
    const matchedIds = new Set(nameMatches.map((p) => p._id));
    const brandMatches = all.filter(
      (p) => !matchedIds.has(p._id) && !!p.brand && p.brand.name.toLowerCase().includes(ql)
    );
    matched = [...nameMatches, ...brandMatches];
  }

  const catMatches = categories
    .filter((c) => c.name.toLowerCase().includes(ql))
    .slice(0, 4);

  return Response.json(
    {
      query: q,
      products: matched.slice(0, SUGGEST_LIMIT).map(simpleSuggestion),
      categories: catMatches.map((c) => ({ name: c.name, slug: c.slug })),
    },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } }
  );
}