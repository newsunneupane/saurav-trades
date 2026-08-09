import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { getGoogleAuthURL, sanitizeNext, STATE_COOKIE } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const next = sanitizeNext(req.nextUrl.searchParams.get("next") || "/");
  const state = randomBytes(16).toString("hex");

  const res = NextResponse.redirect(getGoogleAuthURL(state));
  res.cookies.set(STATE_COOKIE, `${state}|${next}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return res;
}