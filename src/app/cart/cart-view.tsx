"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShoppingCart,
  Trash2,
  ArrowLeft,
  Send,
  CheckCircle,
  AlertCircle,
  Minus,
  Plus,
  Package,
  LogIn,
} from "lucide-react";
import { useCart } from "../component/cartContext";
import { formatCurrency } from "@/lib/utils";
import type { SessionUser } from "@/lib/auth";

const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export default function CartView() {
  const { cart, updateQuantity, removeFromCart, clearCart, subtotal } = useCart();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerBusiness, setCustomerBusiness] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error" | "notice" | null;
    message: string;
  }>({ type: null, message: "" });
  const [inlineEmail, setInlineEmail] = useState("");
  const [inlinePassword, setInlinePassword] = useState("");
  const [inlineLoginError, setInlineLoginError] = useState("");
  const [inlineLoginLoading, setInlineLoginLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        const u: SessionUser | null = d.user ?? null;
        setUser(u);
        if (u) {
          setCustomerName((prev) => prev || u.name || "");
          setCustomerBusiness((prev) => prev || u.businessName || "");
          setCustomerEmail((prev) => prev || u.email || "");
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const handleInlineLogin = async (e: FormEvent) => {
    e.preventDefault();
    setInlineLoginError("");

    if (!inlineEmail.trim() || !inlinePassword) {
      setInlineLoginError("Please enter your email and password");
      return;
    }

    setInlineLoginLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inlineEmail, password: inlinePassword }),
      });
      if (res.ok) {
        window.location.assign("/cart");
        return;
      }
      const data = await res.json().catch(() => ({}));
      setInlineLoginError(data.message || "Unable to sign in. Please try again.");
    } catch {
      setInlineLoginError("Network error. Please try again.");
    } finally {
      setInlineLoginLoading(false);
    }
  };

  const handleSubmitOrder = async () => {
    if (!user) {
      setSubmitStatus({
        type: "notice",
        message: "Please sign in to continue — we're taking you to the sign in page…",
      });
      setTimeout(() => {
        window.location.assign("/login?next=/cart");
      }, 1200);
      return;
    }
    if (!customerName.trim()) {
      setSubmitStatus({ type: "error", message: "Please enter your name" });
      return;
    }
    if (!customerBusiness.trim()) {
      setSubmitStatus({ type: "error", message: "Please enter your business name" });
      return;
    }
    if (!customerEmail.trim() || !isValidEmail(customerEmail)) {
      setSubmitStatus({ type: "error", message: "Please enter a valid email" });
      return;
    }
    if (!customerPhone.trim()) {
      setSubmitStatus({ type: "error", message: "Please enter your phone number" });
      return;
    }
    if (cart.length === 0) {
      setSubmitStatus({ type: "error", message: "Your cart is empty" });
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus({ type: null, message: "" });

    try {
      const items = cart.map((line) => ({
        productId: line.productId,
        name: line.name,
        price: line.price,
        quantity: line.quantity,
      }));

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerBusiness: customerBusiness.trim(),
          customerEmail: customerEmail.trim(),
          customerPhone: customerPhone.trim(),
          items,
        }),
      });

      const data = await response.json();

      if (response.ok && data.order) {
        const order = data.order;
        const whatsapp = (data.whatsapp || "").replace(/\D/g, "");
        const storeName = data.storeName || "Saurav Trades";
        const orderRef = (order._id || "").toString().slice(-6).toUpperCase();

        const lines = order.items
          .map(
            (item: { name: string; quantity: number; price: number }, i: number) =>
              `${i + 1}. ${item.name} — ${item.quantity} × ${formatCurrency(item.price)} = ${formatCurrency(item.quantity * item.price)}`
          )
          .join("\n");

        const message =
          `Hello ${storeName},\n` +
          `New order #${orderRef}\n` +
          `From: ${customerName.trim()}\n` +
          (customerBusiness.trim()
            ? `Business: ${customerBusiness.trim()}\n`
            : "") +
          `Email: ${customerEmail.trim()}\n` +
          `Phone: ${customerPhone.trim()}\n\n` +
          `Items:\n${lines}\n\n` +
          `Total: ${formatCurrency(order.total)}`;

        if (whatsapp) {
          window.open(
            `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`,
            "_blank"
          );
          setSubmitStatus({
            type: "success",
            message: "Order placed successfully! We'll contact you soon.",
          });
        } else {
          setSubmitStatus({
            type: "success",
            message:
              "Order placed! We don't have a WhatsApp number set yet, so we'll reach you by phone.",
          });
        }
        setCustomerName("");
        setCustomerBusiness("");
        setCustomerEmail("");
        setCustomerPhone("");
        clearCart();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setSubmitStatus({
          type: "error",
          message: data.message || "Failed to place order. Please try again.",
        });
      }
    } catch {
      setSubmitStatus({
        type: "error",
        message: "Network error. Please check your connection and try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 sm:pt-40 pb-16 bg-linear-to-b from-[var(--ocean-surface-light)] to-[var(--ocean-surface-light)] relative overflow-hidden w-full">
      <div className="ocean-blob ocean-blob-1" />
      <div className="ocean-blob ocean-blob-2" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 relative z-10 w-full">
        <div className="mb-8 w-full">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[var(--ocean-text-secondary)] hover:text-[var(--ocean-text)] transition-colors mb-4 text-sm sm:text-base"
          >
            <ArrowLeft size={20} className="shrink-0" aria-hidden="true" />
            <span className="truncate">Continue Shopping</span>
          </Link>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold break-words text-[var(--ocean-text)]">
            Shopping Cart
          </h1>
          <p className="mt-2 text-[var(--ocean-text-secondary)] text-sm sm:text-base">
            {cart.length} {cart.length === 1 ? "item" : "items"} in your cart
          </p>
        </div>

        {submitStatus.type && (
          <div
            role="status"
            className={`mb-6 flex items-start gap-3 p-4 rounded-xl w-full ${
              submitStatus.type === "success"
                ? "bg-[color-mix(in_srgb,var(--ocean-success)_10%,transparent)] border border-[color-mix(in_srgb,var(--ocean-success)_30%,transparent)]"
                : submitStatus.type === "notice"
                  ? "bg-[var(--ocean-surface-light)] border border-[color-mix(in_srgb,var(--ocean-accent-dark)_40%,transparent)]"
                  : "bg-[color-mix(in_srgb,var(--ocean-danger)_10%,transparent)] border border-[color-mix(in_srgb,var(--ocean-danger)_30%,transparent)]"
            }`}
          >
            {submitStatus.type === "success" ? (
              <CheckCircle size={20} className="text-[var(--ocean-success)] shrink-0 mt-0.5" aria-hidden="true" />
            ) : submitStatus.type === "notice" ? (
              <LogIn size={20} className="text-[var(--ocean-accent-dark)] shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertCircle size={20} className="text-[var(--ocean-danger)] shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <p
              className={`text-xs sm:text-sm break-words ${
                submitStatus.type === "success"
                  ? "text-[var(--ocean-text)]"
                  : submitStatus.type === "notice"
                    ? "text-[var(--ocean-accent-dark)]"
                    : "text-[var(--ocean-danger)]"
              }`}
            >
              {submitStatus.message}
            </p>
          </div>
        )}

        {cart.length === 0 ? (
          <div className="text-center py-20 w-full">
            <div className="inline-flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full glass-light mb-6">
              <ShoppingCart size={40} className="text-[var(--ocean-text-muted)] sm:w-12 sm:h-12" aria-hidden="true" />
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold text-[var(--ocean-text)] mb-2 px-4 break-words">
              Your cart is empty
            </h2>
            <p className="text-sm sm:text-base text-[var(--ocean-text-secondary)] mb-6 px-4">
              Add some products to get started
            </p>
            <Link href="/products">
              <button className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl text-[var(--ocean-text)] text-sm sm:text-base font-semibold bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] shadow-lg shadow-orange-900/20 hover:shadow-xl transition-all">
                Browse Products
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4 w-full min-w-0">
              <div className="glass-light rounded-2xl p-4 sm:p-6 w-full">
                <h2 className="text-lg sm:text-xl font-semibold text-[var(--ocean-text)] mb-4 break-words">
                  Cart Items
                </h2>
                <div className="space-y-4 w-full">
                  {cart.map((product) => (
                    <div
                      key={product.productId}
                      className="flex gap-3 sm:gap-4 p-3 sm:p-4 bg-[var(--ocean-surface-light)] rounded-xl border border-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] hover:shadow-md transition-all w-full min-w-0"
                    >
                      {/* Product Image */}
                      <Link
                        href={`/product/${product.slug}`}
                        className="relative w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-lg overflow-hidden bg-[var(--ocean-surface)] shrink-0 block"
                      >
                        {product.imageurl ? (
                          <Image
                            src={product.imageurl}
                            alt={product.name}
                            fill
                            sizes="80px"
                            className="object-contain p-2"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <Package size={20} className="text-[var(--ocean-text-muted)]" aria-hidden="true" />
                          </div>
                        )}
                      </Link>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0 overflow-hidden">
                        <Link href={`/product/${product.slug}`}>
                          <h3 className="font-semibold text-[var(--ocean-text)] mb-1 line-clamp-2 text-xs sm:text-sm md:text-base break-words hover:text-[var(--ocean-text)] transition-colors">
                            {product.name}
                          </h3>
                        </Link>
                        <span className="inline-block px-2 py-0.5 text-xs font-medium text-[var(--ocean-on-panel)] bg-[var(--ocean-panel-2)] rounded-full max-w-full truncate">
                          {product.category}
                        </span>
                        <p className="mt-1.5 text-sm font-semibold text-[var(--ocean-text)]">
                          {formatCurrency(product.price)}
                        </p>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex flex-col items-center gap-2 shrink-0">
                        <div className="flex items-center rounded-lg border border-[color-mix(in_srgb,var(--ocean-panel)_15%,transparent)]">
                          <button
                            onClick={() => updateQuantity(product.productId, product.quantity - 1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center p-2 text-[var(--ocean-text-secondary)] hover:text-[var(--ocean-text)] cursor-pointer"
                          >
                            <Minus size={14} aria-hidden="true" />
                          </button>
                          <span className="w-8 text-center text-sm font-semibold text-[var(--ocean-text)]">
                            {product.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(product.productId, product.quantity + 1)}
                            aria-label={`Increase quantity of ${product.name}`}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center p-2 text-[var(--ocean-text-secondary)] hover:text-[var(--ocean-text)] cursor-pointer"
                          >
                            <Plus size={14} aria-hidden="true" />
                          </button>
                        </div>
                        <span className="text-xs text-[var(--ocean-text-muted)]">
                          = {formatCurrency(product.price * product.quantity)}
                        </span>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeFromCart(product.productId)}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center p-2 rounded-lg text-[var(--ocean-danger)] hover:bg-[var(--ocean-surface-light)] transition-all shrink-0"
                        title="Remove from cart"
                        aria-label={`Remove ${product.name} from cart`}
                      >
                        <Trash2 size={16} className="sm:w-[18px] sm:h-[18px]" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-4 border-t border-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] flex items-center justify-between">
                  <button
                    onClick={clearCart}
                    className="px-4 py-2 rounded-lg text-[var(--ocean-danger)] border border-[color-mix(in_srgb,var(--ocean-danger)_30%,transparent)] hover:bg-[var(--ocean-surface-light)] transition-all text-xs sm:text-sm font-medium"
                  >
                    Clear Cart
                  </button>
                  <p className="text-sm text-[var(--ocean-text-secondary)]">
                    Subtotal:{" "}
                    <span className="font-bold text-[var(--ocean-text)]">
                      {formatCurrency(subtotal)}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Checkout Form */}
            <div className="lg:col-span-1 w-full min-w-0">
              <div className="bg-[var(--ocean-panel-2)] rounded-2xl p-4 sm:p-6 lg:sticky lg:top-24 w-full">
                <h2 className="text-lg sm:text-xl font-semibold text-[var(--ocean-on-panel)] mb-6 break-words">
                  Checkout
                </h2>

                {!user ? (
                  <form onSubmit={handleInlineLogin} className="space-y-4">
                    <p className="text-xs sm:text-sm text-[var(--ocean-on-panel-muted)]">
                      Sign in to place your order — it only takes a moment and we&apos;ll
                      remember your details.
                    </p>

                    {inlineLoginError && (
                      <div
                        role="alert"
                        className="rounded-xl bg-[var(--ocean-danger)] border border-[color-mix(in_srgb,var(--ocean-danger)_20%,transparent)] px-4 py-3 text-xs sm:text-sm text-[var(--ocean-danger)]"
                      >
                        {inlineLoginError}
                      </div>
                    )}

                    <div className="w-full">
                      <label
                        htmlFor="login-email"
                        className="block text-xs sm:text-sm font-medium text-[var(--ocean-on-panel)] mb-2"
                      >
                        Email address
                      </label>
                      <input
                        type="email"
                        id="login-email"
                        value={inlineEmail}
                        onChange={(e) => setInlineEmail(e.target.value)}
                        autoComplete="email"
                        className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-[var(--ocean-surface-light)] text-[var(--ocean-text)] border border-transparent focus:ring-2 focus:ring-[color-mix(in_srgb,var(--ocean-accent)_70%,transparent)] focus:border-transparent focus:outline-none transition-all text-sm sm:text-base"
                        placeholder="you@example.com"
                        required
                      />
                    </div>

                    <div className="w-full">
                      <div className="flex items-center justify-between mb-2">
                        <label
                          htmlFor="login-password"
                          className="block text-xs sm:text-sm font-medium text-[var(--ocean-on-panel)]"
                        >
                          Password
                        </label>
                        <Link
                          href="/forgot-password"
                          className="text-xs text-[var(--ocean-accent)] hover:text-[var(--ocean-accent-dark)] font-medium transition-colors"
                        >
                          Forgot password?
                        </Link>
                      </div>
                      <input
                        type="password"
                        id="login-password"
                        value={inlinePassword}
                        onChange={(e) => setInlinePassword(e.target.value)}
                        autoComplete="current-password"
                        className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-[var(--ocean-surface-light)] text-[var(--ocean-text)] border border-transparent focus:ring-2 focus:ring-[color-mix(in_srgb,var(--ocean-accent)_70%,transparent)] focus:border-transparent focus:outline-none transition-all text-sm sm:text-base"
                        placeholder="Enter your password"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={inlineLoginLoading}
                      className="w-full mt-2 flex items-center justify-center gap-2 px-4 sm:px-6 py-3 sm:py-4 rounded-xl text-[var(--ocean-text)] text-sm sm:text-base font-semibold bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] shadow-lg shadow-orange-900/20 hover:shadow-xl transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <LogIn size={18} className="sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {inlineLoginLoading ? "Signing in..." : "Sign In & Continue"}
                      </span>
                    </button>

                    <p className="text-xs sm:text-sm text-[var(--ocean-on-panel-muted)] text-center pt-2">
                      New here?{" "}
                      <Link
                        href="/register?next=/cart"
                        className="font-semibold text-[var(--ocean-accent)] hover:text-[var(--ocean-accent-dark)] transition-colors"
                      >
                        Create an account
                      </Link>
                    </p>
                  </form>
                ) : (
                <div className="space-y-4 w-full">
                  <div className="w-full">
                    <label
                      htmlFor="name"
                      className="block text-xs sm:text-sm font-medium text-[var(--ocean-on-panel)] mb-2"
                    >
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-[var(--ocean-surface-light)] text-[var(--ocean-text)] border border-transparent focus:ring-2 focus:ring-[color-mix(in_srgb,var(--ocean-accent)_70%,transparent)] focus:border-transparent focus:outline-none transition-all text-sm sm:text-base"
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="w-full">
                    <label
                      htmlFor="businessName"
                      className="block text-xs sm:text-sm font-medium text-[var(--ocean-on-panel)] mb-2"
                    >
                      Business Name *
                    </label>
                    <input
                      type="text"
                      id="businessName"
                      value={customerBusiness}
                      onChange={(e) => setCustomerBusiness(e.target.value)}
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-[var(--ocean-surface-light)] text-[var(--ocean-text)] border border-transparent focus:ring-2 focus:ring-[color-mix(in_srgb,var(--ocean-accent)_70%,transparent)] focus:border-transparent focus:outline-none transition-all text-sm sm:text-base"
                      placeholder="Enter your business name"
                      required
                    />
                  </div>

                  <div className="w-full">
                    <label
                      htmlFor="email"
                      className="block text-xs sm:text-sm font-medium text-[var(--ocean-on-panel)] mb-2"
                    >
                      Email *
                    </label>
                    <input
                      type="email"
                      id="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-[var(--ocean-surface-light)] text-[var(--ocean-text)] border border-transparent focus:ring-2 focus:ring-[color-mix(in_srgb,var(--ocean-accent)_70%,transparent)] focus:border-transparent focus:outline-none transition-all text-sm sm:text-base"
                      placeholder="you@example.com"
                      readOnly={!user}
                      required
                    />
                  </div>

                  <div className="w-full">
                    <label
                      htmlFor="phone"
                      className="block text-xs sm:text-sm font-medium text-[var(--ocean-on-panel)] mb-2"
                    >
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-[var(--ocean-surface-light)] text-[var(--ocean-text)] border border-transparent focus:ring-2 focus:ring-[color-mix(in_srgb,var(--ocean-accent)_70%,transparent)] focus:border-transparent focus:outline-none transition-all text-sm sm:text-base"
                      placeholder="+977 9812345678"
                      required
                    />
                  </div>

                  <div className="pt-4 border-t border-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] w-full space-y-2">
                    <div className="flex justify-between text-xs sm:text-sm text-[var(--ocean-on-panel-muted)]">
                      <span>Total Items</span>
                      <span className="font-semibold">
                        {cart.reduce((sum, p) => sum + p.quantity, 0)}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs sm:text-sm text-[var(--ocean-on-panel-muted)]">
                      <span>Total</span>
                      <span className="font-semibold text-[var(--ocean-accent)]">
                        {formatCurrency(subtotal)}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleSubmitOrder}
                    disabled={isSubmitting || cart.length === 0}
                    className="w-full mt-6 px-4 sm:px-6 py-3 sm:py-4 rounded-xl text-[var(--ocean-text)] text-sm sm:text-base font-semibold bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] shadow-lg shadow-orange-900/20 hover:shadow-xl transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      "Placing Order..."
                    ) : !user ? (
                      <>
                        <LogIn size={18} className="sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
                        <span className="truncate">Sign in to Checkout</span>
                      </>
                    ) : (
                      <>
                        <Send size={18} className="sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
                        <span className="truncate">Order via WhatsApp</span>
                      </>
                    )}
                  </button>

                  <p className="text-[10px] sm:text-xs text-[var(--ocean-on-panel-muted)] text-center mt-4 break-words px-2">
                    Your order will be confirmed on WhatsApp. We&apos;ll contact you shortly.
                  </p>
                </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}