import { getCategories } from "@/lib/data";

export async function GET() {
  const categories = await getCategories();
  return Response.json(
    { categories },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } }
  );
}