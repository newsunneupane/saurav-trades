import { getSettings } from "@/lib/data";

export async function GET() {
  const settings = await getSettings();
  return Response.json(
    { settings },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } }
  );
}