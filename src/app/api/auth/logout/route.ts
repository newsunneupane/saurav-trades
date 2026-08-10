import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { COOKIE_NAME, cookieOpts, sanitizeNext } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const next = sanitizeNext(req.nextUrl.searchParams.get("next") || "/");
  const store = await cookies();
  store.set(COOKIE_NAME, "", { ...cookieOpts, maxAge: 0 });
  return NextResponse.redirect(new URL(next, req.url));
}

export async function POST(req: NextRequest) {
  return GET(req);
}