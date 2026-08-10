import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  COOKIE_NAME,
  cookieOpts,
  createSessionToken,
  exchangeCodeForToken,
  fetchGoogleUser,
  sanitizeNext,
  sessionCookieMaxAge,
  STATE_COOKIE,
} from "@/lib/auth";

const { httpOnly, secure, sameSite, path } = cookieOpts;

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const stateCookie = req.cookies.get(STATE_COOKIE)?.value;

  if (!code || !state || !stateCookie) {
    return NextResponse.redirect("/login?error=1");
  }

  const [cookieState, nextRaw] = stateCookie.split("|");
  if (cookieState !== state) {
    return NextResponse.redirect("/login?error=1");
  }

  const next = sanitizeNext(nextRaw || "/");

  try {
    const tokens = await exchangeCodeForToken(code);
    const info = await fetchGoogleUser(tokens.access_token);
    const token = await createSessionToken({
      name: info.name || info.email,
      email: info.email,
      picture: info.picture,
    });

    const store = await cookies();
    store.set(STATE_COOKIE, "", { httpOnly, secure, sameSite, path, maxAge: 0 });
    store.set(COOKIE_NAME, token, {
      httpOnly,
      secure,
      sameSite,
      path,
      maxAge: sessionCookieMaxAge(),
    });
    return NextResponse.redirect(new URL(next, req.url));
  } catch {
    return NextResponse.redirect("/login?error=1");
  }
}