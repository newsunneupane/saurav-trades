import type { Metadata } from "next";
import LoginForm from "@/app/component/login-form";
import { sanitizeNext } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign In",
  robots: { index: false, follow: false },
};

type Props = {
  searchParams: Promise<{
    next?: string;
    error?: string;
    verified?: string;
    reset?: string;
    email?: string;
  }>;
};

const GOOGLE_ENABLED = !!process.env.GOOGLE_CLIENT_ID && !!process.env.GOOGLE_CLIENT_SECRET;

export default async function LoginPage({ searchParams }: Props) {
  const { next, error, verified, reset, email } = await searchParams;
  return (
    <LoginForm
      next={sanitizeNext(next || "/")}
      error={!!error}
      verified={verified === "1"}
      reset={reset === "1"}
      initialEmail={email || ""}
      showGoogle={GOOGLE_ENABLED}
    />
  );
}