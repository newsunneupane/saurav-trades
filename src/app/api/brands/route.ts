import { getBrands } from "@/lib/data";

export async function GET() {
  const brands = await getBrands();
  return Response.json({ brands });
}