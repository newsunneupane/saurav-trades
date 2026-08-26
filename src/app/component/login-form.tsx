"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import {
  IconShieldCheck,
  IconMail,
  IconLock,
  IconEye,
  IconEyeOff,
  IconAlertCircle,
  IconArrowLeft,
  IconArrowRight,
  IconRefresh,
} from "@tabler/icons-react";

function GoogleLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

const inputClass =
  "w-full pl-11 pr-4 py-3 rounded-xl border border-[color-mix(in_srgb,var(--ocean-panel)_15%,transparent)] bg-[var(--ocean-surface-light)] focus:outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--ocean-accent)_60%,transparent)] text-[var(--ocean-text)] placeholder:text-[var(--ocean-text-muted)]";

interface Props {
  next: string;
  error?: boolean;
  verified?: boolean;
  reset?: boolean;
  initialEmail?: string;
  showGoogle?: boolean;
}

export default function LoginForm({
  next,
  error,
  verified,
  reset,
  initialEmail = "",
  showGoogle = false,
}: Props) {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [unverified, setUnverified] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [verifyCode, setVerifyCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  const handleGoogle = () => {
    window.location.href = `/api/auth/google?next=${encodeURIComponent(next)}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setNotice("");
    setUnverified(false);
    setNotFound(false);

    if (!email.trim() || !password) {
      setFormError("Please enter your email and password");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        window.location.href = next;
        return;
      }
      setNotFound(res.status === 404);
      if (res.status === 403 && data.unverified) {
        setUnverified(true);
        setFormError(data.message || "Please verify your email first");
      } else {
        setFormError(data.message || "Unable to sign in. Please try again.");
      }
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setNotice("");

    if (verifyCode.trim().length !== 6) {
      setFormError("Please enter the 6-digit code from your email");
      return;
    }

    setVerifying(true);
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: verifyCode }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setUnverified(false);
        setVerifyCode("");
        setFormError("");
        setNotice("Email verified successfully. You can now sign in.");
      } else {
        setFormError(data.message || "Invalid code. Please try again.");
      }
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) {
      setFormError("Please enter your email address");
      return;
    }
    setResending(true);
    setFormError("");
    setNotice("");
    try {
      const res = await fetch("/api/auth/resend-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, purpose: "signup" }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) setNotice(data.message || "A new verification code has been sent.");
      else setFormError(data.message || "Unable to resend the code.");
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-32 sm:py-40 relative overflow-hidden">
      <div className="ocean-blob ocean-blob-1" />
      <div className="ocean-blob ocean-blob-2" />

      <div className="w-full max-w-md relative z-10">
        <div className="bg-[color-mix(in_srgb,var(--ocean-surface-light)_90%,transparent)] backdrop-blur rounded-3xl shadow-xl border border-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] p-8 sm:p-10">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-linear-to-br from-[var(--ocean-panel)] to-[var(--ocean-secondary)] flex items-center justify-center">
              <IconShieldCheck size={32} className="text-[var(--ocean-on-panel-muted)]" aria-hidden="true" />
            </div>
            <h1 className="text-3xl font-bold text-[var(--ocean-text)]">Welcome back</h1>
            <p className="mt-2 text-[var(--ocean-text-secondary)] text-sm">
              Sign in to your account to continue shopping.
            </p>
          </div>

          {verified && (
            <div className="mb-6 rounded-xl bg-[var(--ocean-success)] border border-[color-mix(in_srgb,var(--ocean-success)_30%,transparent)] px-4 py-3 text-sm text-[var(--ocean-success)]">
              Email verified successfully. You can now sign in.
            </div>
          )}
          {reset && (
            <div className="mb-6 rounded-xl bg-[var(--ocean-success)] border border-[color-mix(in_srgb,var(--ocean-success)_30%,transparent)] px-4 py-3 text-sm text-[var(--ocean-success)]">
              Password updated successfully. You can now sign in.
            </div>
          )}
          {error && (
            <div className="mb-6 rounded-xl bg-[var(--ocean-danger)] border border-[color-mix(in_srgb,var(--ocean-danger)_20%,transparent)] px-4 py-3 text-sm text-[var(--ocean-danger)]">
              Sign-in failed. Please try again.
            </div>
          )}
          {notice && (
            <div className="mb-6 rounded-xl bg-[var(--ocean-success)] border border-[color-mix(in_srgb,var(--ocean-success)_30%,transparent)] px-4 py-3 text-sm text-[var(--ocean-success)]">
              {notice}
            </div>
          )}
          {formError && !notFound && !unverified && (
            <div
              role="alert"
              className="mb-6 rounded-xl bg-[var(--ocean-danger)] border border-[color-mix(in_srgb,var(--ocean-danger)_20%,transparent)] px-4 py-3 text-sm text-[var(--ocean-danger)] flex items-start gap-2"
            >
              <IconAlertCircle size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          {notFound && (
            <div
              role="alert"
              className="mb-6 rounded-xl bg-[var(--ocean-surface-light)] border border-[color-mix(in_srgb,var(--ocean-accent)_30%,transparent)] px-4 py-3 text-sm"
            >
              <p className="text-[var(--ocean-accent-dark)]">
                {formError || "No account found with this email."}
              </p>
              <Link
                href={`/register?next=${encodeURIComponent(next)}&email=${encodeURIComponent(email)}`}
                className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[var(--ocean-accent-dark)] hover:text-[var(--ocean-accent)] transition-colors"
              >
                Create an account
                <IconArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          )}

          {unverified && (
            <div className="mb-6 rounded-xl bg-[var(--ocean-surface-light)] border border-[color-mix(in_srgb,var(--ocean-accent)_40%,transparent)] px-4 py-3 text-sm">
              <p className="text-[var(--ocean-accent-dark)]">
                {formError || "Please verify your email before signing in. We sent a code to your inbox."}
              </p>
              <form onSubmit={handleVerifyCode} className="mt-3 flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ""))}
                  maxLength={6}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="6-digit code"
                  aria-label="Verification code"
                  className="flex-1 min-w-0 rounded-lg border border-[color-mix(in_srgb,var(--ocean-accent)_40%,transparent)] bg-[var(--ocean-surface-light)] px-3 py-2 text-[var(--ocean-text)] placeholder:text-[var(--ocean-text-muted)] focus:outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--ocean-accent)_60%,transparent)]"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={verifying}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-semibold text-[var(--ocean-text)] bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] hover:shadow-md transition-all disabled:opacity-60 cursor-pointer"
                  >
                    {verifying ? "Verifying..." : "Verify"}
                  </button>
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resending}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--ocean-accent-dark)] hover:text-[var(--ocean-accent)] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <IconRefresh size={16} aria-hidden="true" />
                    {resending ? "Sending..." : "Resend"}
                  </button>
                </div>
              </form>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[var(--ocean-text)] mb-1.5">
                Email address
              </label>
              <div className="relative">
                <IconMail
                  size={18}
                  aria-hidden="true"
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ocean-text-muted)]"
                />
                <input
                  id="email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-sm font-medium text-[var(--ocean-text)]">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-sm text-[var(--ocean-accent)] hover:text-[var(--ocean-accent-dark)] font-medium transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <IconLock
                  size={18}
                  aria-hidden="true"
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ocean-text-muted)]"
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`${inputClass} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ocean-text-muted)] hover:text-[var(--ocean-text)] p-1 cursor-pointer"
                >
                  {showPassword ? (
                    <IconEyeOff size={18} aria-hidden="true" />
                  ) : (
                    <IconEye size={18} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center rounded-2xl px-6 py-3.5 font-semibold text-[var(--ocean-text)] bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] shadow-lg shadow-orange-900/20 hover:shadow-xl hover:-translate-y-0.5 active:scale-95 transition-all duration-200 min-h-12 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {showGoogle && (
            <>
              <div className="flex items-center gap-3 my-6">
                <span className="flex-1 h-px bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)]" />
                <span className="text-xs text-[var(--ocean-text-muted)] uppercase tracking-wider">or continue with</span>
                <span className="flex-1 h-px bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)]" />
              </div>

              <button
                onClick={handleGoogle}
                className="w-full inline-flex items-center justify-center gap-3 rounded-2xl border border-[color-mix(in_srgb,var(--ocean-panel)_15%,transparent)] bg-[var(--ocean-surface-light)] px-6 py-3.5 font-semibold text-[var(--ocean-text)] shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-95 transition-all duration-200 min-h-12 cursor-pointer"
              >
                <GoogleLogo />
                Continue with Google
              </button>
            </>
          )}

          <p className="mt-6 text-center text-sm text-[var(--ocean-text-secondary)]">
            Don&apos;t have an account?{" "}
            <Link href={`/register?next=${encodeURIComponent(next)}`} className="font-semibold text-[var(--ocean-accent)] hover:text-[var(--ocean-accent-dark)]">
              Register
            </Link>
          </p>
        </div>

        <div className="mt-6 text-center">
          <Link
            href={next.startsWith("/") ? next : "/"}
            className="inline-flex items-center gap-1.5 text-sm text-[var(--ocean-text-secondary)] hover:text-[var(--ocean-text)] transition-colors"
          >
            <IconArrowLeft size={16} aria-hidden="true" />
            Back to store
          </Link>
        </div>
      </div>
    </div>
  );
}
