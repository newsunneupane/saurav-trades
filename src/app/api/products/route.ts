import { NextRequest } from "next/server";
import { getProducts } from "@/lib/data";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const search = searchParams.get("search") || "";
  const brandId = searchParams.get("brandId") || "";
  const categoryId = searchParams.get("categoryId") || "";
  const featuredOnly = searchParams.get("featured") === "1";
  const limit = Math.max(0, parseInt(searchParams.get("limit") || "0", 10) || 0);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

  const products = await getProducts({
    search: search || undefined,
    brandId: brandId || undefined,
    categoryId: categoryId || undefined,
    featured: featuredOnly || undefined,
    limit: limit || undefined,
    skip: limit ? (page - 1) * limit : undefined,
  });

  return Response.json(
    { products },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } }
  );
}