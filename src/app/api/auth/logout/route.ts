import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, cookieOpts, sanitizeNext } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const next = sanitizeNext(req.nextUrl.searchParams.get("next") || "/");
  const res = NextResponse.redirect(next);
  res.cookies.set(COOKIE_NAME, "", { ...cookieOpts, maxAge: 0 });
  return res;
}

export async function POST(req: NextRequest) {
  return GET(req);
}