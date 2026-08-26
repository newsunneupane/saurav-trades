"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import {
  IconShieldCheck,
  IconUser,
  IconBuilding,
  IconMail,
  IconLock,
  IconEye,
  IconEyeOff,
  IconAlertCircle,
  IconArrowLeft,
  IconMailCheck,
  IconRefresh,
} from "@tabler/icons-react";

const inputClass =
  "w-full pl-11 pr-4 py-3 rounded-xl border border-[color-mix(in_srgb,var(--ocean-panel)_15%,transparent)] bg-[var(--ocean-surface-light)] focus:outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--ocean-accent)_60%,transparent)] text-[var(--ocean-text)] placeholder:text-[var(--ocean-text-muted)]";

interface Props {
  next: string;
}

export default function RegisterForm({ next }: Props) {
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const handleSubmitDetails = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setNotice("");

    if (!name.trim() || !businessName.trim() || !email.trim() || !password || !confirmPassword) {
      setFormError("Please fill in all fields");
      return;
    }
    if (password !== confirmPassword) {
      setFormError("Passwords do not match");
      return;
    }
    if (password.length < 6) {
      setFormError("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, businessName, email, password }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setStep(2);
        setNotice(data.message || "Enter the 6-digit code sent to your email.");
      } else {
        setFormError(data.message || "Unable to register. Please try again.");
      }
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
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
      if (res.ok) setNotice(data.message || "A new code has been sent.");
      else setFormError(data.message || "Unable to resend code.");
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setResending(false);
    }
  };

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setNotice("");

    if (code.trim().length !== 6) {
      setFormError("Please enter the 6-digit code from your email");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        window.location.href = `/login?verified=1&email=${encodeURIComponent(email)}&next=${encodeURIComponent(next)}`;
      } else {
        setFormError(data.message || "Invalid code. Please try again.");
      }
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setLoading(false);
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
            <h1 className="text-3xl font-bold text-[var(--ocean-text)]">
              {step === 1 ? "Create your account" : "Verify your email"}
            </h1>
            <p className="mt-2 text-[var(--ocean-text-secondary)] text-sm">
              {step === 1
                ? "Register with your email to get started."
                : `We sent a 6-digit code to ${email || "your email"} to confirm your address."`}
            </p>
          </div>

          {formError && (
            <div
              role="alert"
              className="mb-6 rounded-xl bg-[var(--ocean-danger)] border border-[color-mix(in_srgb,var(--ocean-danger)_20%,transparent)] px-4 py-3 text-sm text-[var(--ocean-danger)] flex items-start gap-2"
            >
              <IconAlertCircle size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}
          {notice && (
            <div className="mb-6 rounded-xl bg-[var(--ocean-success)] border border-[color-mix(in_srgb,var(--ocean-success)_30%,transparent)] px-4 py-3 text-sm text-[var(--ocean-success)]">
              {notice}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleSubmitDetails} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-[var(--ocean-text)] mb-1.5">
                  Full name
                </label>
                <div className="relative">
                  <IconUser
                    size={18}
                    aria-hidden="true"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ocean-text-muted)]"
                  />
                  <input
                    id="name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="businessName" className="block text-sm font-medium text-[var(--ocean-text)] mb-1.5">
                  Business name
                </label>
                <div className="relative">
                  <IconBuilding
                    size={18}
                    aria-hidden="true"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ocean-text-muted)]"
                  />
                  <input
                    id="businessName"
                    type="text"
                    name="businessName"
                    autoComplete="organization"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Your business name"
                    className={inputClass}
                  />
                </div>
              </div>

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
                <label htmlFor="password" className="block text-sm font-medium text-[var(--ocean-text)] mb-1.5">
                  Password
                </label>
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
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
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

              <div>
                <label htmlFor="confirm" className="block text-sm font-medium text-[var(--ocean-text)] mb-1.5">
                  Confirm password
                </label>
                <div className="relative">
                  <IconLock
                    size={18}
                    aria-hidden="true"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ocean-text-muted)]"
                  />
                  <input
                    id="confirm"
                    type={showPassword ? "text" : "password"}
                    name="confirm"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className={inputClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center rounded-2xl px-6 py-3.5 font-semibold text-[var(--ocean-text)] bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] shadow-lg shadow-orange-900/20 hover:shadow-xl hover:-translate-y-0.5 active:scale-95 transition-all duration-200 min-h-12 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="space-y-4">
              <div>
                <label htmlFor="code" className="block text-sm font-medium text-[var(--ocean-text)] mb-1.5">
                  Verification code
                </label>
                <div className="relative">
                  <IconMailCheck
                    size={18}
                    aria-hidden="true"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ocean-text-muted)]"
                  />
                  <input
                    id="code"
                    type="text"
                    name="code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="6-digit code"
                    className={`${inputClass} tracking-[0.5em] text-center`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center rounded-2xl px-6 py-3.5 font-semibold text-[var(--ocean-text)] bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] shadow-lg shadow-orange-900/20 hover:shadow-xl hover:-translate-y-0.5 active:scale-95 transition-all duration-200 min-h-12 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Verifying..." : "Verify Email"}
              </button>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setFormError("");
                    setNotice("");
                  }}
                  className="inline-flex items-center gap-1.5 text-sm text-[var(--ocean-text-secondary)] hover:text-[var(--ocean-text)] transition-colors"
                >
                  <IconArrowLeft size={16} aria-hidden="true" />
                  Change email
                </button>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resending}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ocean-accent)] hover:text-[var(--ocean-accent-dark)] transition-colors disabled:opacity-60"
                >
                  <IconRefresh size={16} aria-hidden="true" />
                  {resending ? "Sending..." : "Resend code"}
                </button>
              </div>
            </form>
          )}

          {step === 1 && (
            <p className="mt-6 text-center text-sm text-[var(--ocean-text-secondary)]">
              Already have an account?{" "}
              <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-semibold text-[var(--ocean-accent)] hover:text-[var(--ocean-accent-dark)]">
                Sign in
              </Link>
            </p>
          )}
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
