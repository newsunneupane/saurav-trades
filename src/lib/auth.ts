import { createHash } from "crypto";
import { SignJWT } from "jose";
import { jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "saurav_session";
const STATE_COOKIE = "saurav_oauth_state";

// Secrets that used to be baked in as fallbacks. Sessions signed with these
// are forgeable by anyone who has read this repository.
const KNOWN_PLACEHOLDERS = new Set([
  "dev-secret-change-me-in-production",
  "change-this-to-a-long-random-string",
]);

function jwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error(
      "JWT_SECRET is not set. Add a long random value to the environment before signing in."
    );
  }

  if (KNOWN_PLACEHOLDERS.has(secret) || secret.length < 32) {
    console.error(
      "SECURITY: JWT_SECRET is a known placeholder or shorter than 32 characters. " +
        "Customer sessions can be forged until it is replaced with a long random value."
    );
  }

  return new TextEncoder().encode(secret);
}

export interface SessionUser {
  name: string;
  businessName?: string;
  email: string;
  picture?: string;
}

export function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
  }
  return process.env.NODE_ENV === "development"
    ? "http://localhost:3000"
    : "https://saurav-trades.vercel.app";
}

export function sanitizeNext(value: string): string {
  const v = value.replace(/[\r\n]+/g, "");
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  return "/";
}

const cookieOpts = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

// ---------- OAuth ----------

export function getGoogleAuthURL(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID || "",
    redirect_uri: `${siteUrl()}/api/auth/callback`,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

interface GoogleToken {
  access_token: string;
  expires_in?: number;
}

export async function exchangeCodeForToken(code: string): Promise<GoogleToken> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID || "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
      redirect_uri: `${siteUrl()}/api/auth/callback`,
      grant_type: "authorization_code",
    }),
  });
  if (!res.ok) throw new Error(`token exchange failed: ${res.status}`);
  return res.json();
}

interface GoogleUserInfo {
  sub: string;
  email: string;
  name?: string;
  picture?: string;
}

export async function fetchGoogleUser(accessToken: string): Promise<GoogleUserInfo> {
  const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`userinfo failed: ${res.status}`);
  return res.json();
}

// ---------- Session ----------

export async function createSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    name: user.name,
    businessName: user.businessName,
    email: user.email,
    picture: user.picture,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.email)
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(jwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, jwtSecret());
    if (!payload.sub || !payload.email) return null;
    const email = payload.email as string;
    return {
      name: (payload.name as string) || (payload.sub as string),
      businessName: payload.businessName as string | undefined,
      email,
      picture: (payload.picture as string | undefined) || gravatarUrl(email, 160),
    };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function sessionCookieMaxAge(): number {
  return 60 * 60 * 24 * 30;
}

export function gravatarUrl(email: string, size = 96): string {
  const hash = createHash("md5")
    .update(email.trim().toLowerCase())
    .digest("hex");
  return `https://www.gravatar.com/avatar/${hash}?s=${size}&d=404`;
}

export { COOKIE_NAME, STATE_COOKIE, cookieOpts };