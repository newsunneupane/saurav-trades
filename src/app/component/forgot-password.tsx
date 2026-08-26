"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import {
  IconShieldCheck,
  IconMail,
  IconLock,
  IconEye,
  IconEyeOff,
  IconAlertCircle,
  IconArrowLeft,
  IconKey,
  IconRefresh,
  IconMailCheck,
} from "@tabler/icons-react";

const inputClass =
  "w-full pl-11 pr-4 py-3 rounded-xl border border-[color-mix(in_srgb,var(--ocean-panel)_15%,transparent)] bg-[var(--ocean-surface-light)] focus:outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--ocean-accent)_60%,transparent)] text-[var(--ocean-text)] placeholder:text-[var(--ocean-text-muted)]";

interface Props {
  initialEmail?: string;
}

export default function ForgotPasswordForm({ initialEmail = "" }: Props) {
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (initialEmail) setEmail(initialEmail);
  }, [initialEmail]);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setNotice("");

    if (!email.trim()) {
      setFormError("Please enter your email address");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStep(2);
        setNotice(data.message || "If an account exists, a reset code has been sent.");
      } else {
        setFormError(data.message || "Unable to send reset code.");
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
        body: JSON.stringify({ email, purpose: "reset" }),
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

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setNotice("");

    if (code.trim().length !== 6) {
      setFormError("Please enter the 6-digit code from your email");
      return;
    }
    if (newPassword.length < 6) {
      setFormError("New password must be at least 6 characters long");
      return;
    }
    if (newPassword !== confirmPassword) {
      setFormError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, newPassword }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        window.location.href = "/login?reset=1";
      } else {
        setFormError(data.message || "Unable to reset password.");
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
              {step === 1 ? "Forgot password?" : "Reset your password"}
            </h1>
            <p className="mt-2 text-[var(--ocean-text-secondary)] text-sm">
              {step === 1
                ? "Enter your email and we'll send you a reset code."
                : `Enter the 6-digit code sent to ${email || "your email"} and choose a new password.`}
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
            <form onSubmit={handleSend} className="space-y-4">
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

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center rounded-2xl px-6 py-3.5 font-semibold text-[var(--ocean-text)] bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] shadow-lg shadow-orange-900/20 hover:shadow-xl hover:-translate-y-0.5 active:scale-95 transition-all duration-200 min-h-12 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Sending code..." : "Send Reset Code"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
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

              <div>
                <label htmlFor="newPassword" className="block text-sm font-medium text-[var(--ocean-text)] mb-1.5">
                  New password
                </label>
                <div className="relative">
                  <IconKey
                    size={18}
                    aria-hidden="true"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ocean-text-muted)]"
                  />
                  <input
                    id="newPassword"
                    type={showPassword ? "text" : "password"}
                    name="newPassword"
                    autoComplete="new-password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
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
                  Confirm new password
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
                    placeholder="Re-enter your new password"
                    className={inputClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center rounded-2xl px-6 py-3.5 font-semibold text-[var(--ocean-text)] bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] shadow-lg shadow-orange-900/20 hover:shadow-xl hover:-translate-y-0.5 active:scale-95 transition-all duration-200 min-h-12 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Updating..." : "Reset Password"}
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
                  Back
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

          <p className="mt-6 text-center text-sm text-[var(--ocean-text-secondary)]">
            Remembered your password?{" "}
            <Link href="/login" className="font-semibold text-[var(--ocean-accent)] hover:text-[var(--ocean-accent-dark)]">
              Sign in
            </Link>
          </p>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm text-[var(--ocean-text-secondary)] hover:text-[var(--ocean-text)] transition-colors"
          >
            <IconArrowLeft size={16} aria-hidden="true" />
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
