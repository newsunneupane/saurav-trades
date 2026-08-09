import { getSettings } from "@/lib/data";

export async function GET() {
  const settings = await getSettings();
  return Response.json({ settings });
}