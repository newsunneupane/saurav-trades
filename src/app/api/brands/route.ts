import { getBrands } from "@/lib/data";

export async function GET() {
  const brands = await getBrands();
  return Response.json(
    { brands },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } }
  );
}