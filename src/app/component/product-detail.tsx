"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ShoppingCart,
  Check,
  Minus,
  Package,
  Truck,
  ShieldCheck,
  Headphones,
} from "lucide-react";
import { useCart, type CartProduct } from "@/app/component/cartContext";
import ProductRail from "./product-rail";
import Breadcrumbs from "./layout/breadcrumbs";
import { formatCurrency } from "@/lib/utils";
import type { ProductDTO } from "@/lib/types";

interface Props {
  slug: string;
  initialProduct?: ProductDTO | null;
  initialRelated?: ProductDTO[];
}

export default function ProductDetail({ slug, initialProduct, initialRelated = [] }: Props) {
  const router = useRouter();
  const { addToCart, isInCart } = useCart();
  const [product, setProduct] = useState<ProductDTO | null>(initialProduct ?? null);
  const [loading, setLoading] = useState(initialProduct === undefined);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState<string>(initialProduct?.images?.[0] || "");

  useEffect(() => {
    if (initialProduct !== undefined) return;
    fetch(`/api/products/${slug}`)
      .then(async (r) => {
        if (!r.ok) throw new Error("not found");
        return r.json();
      })
      .then((data) => {
        setProduct(data.product);
        setActiveImage(data.product?.images?.[0] || "");
      })
      .catch(() => setError("Product not found"))
      .finally(() => setLoading(false));
  }, [slug, initialProduct]);

  const inCart = product ? isInCart(product._id) : false;

  const handleAdd = () => {
    if (!product) return;
    const cartItem: CartProduct = {
      productId: product._id,
      name: product.name,
      slug: product.slug,
      imageurl: product.images?.[0] || "",
      price: product.price,
      mrp: product.mrp,
      category: product.categories?.[0]?.name || "General",
    };
    addToCart(cartItem, quantity);
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-32 pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="h-5 w-24 bg-[color-mix(in_srgb,var(--ocean-panel)_70%,transparent)] rounded animate-pulse mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="aspect-square rounded-2xl bg-[color-mix(in_srgb,var(--ocean-panel)_70%,transparent)] animate-pulse" />
            <div className="space-y-4">
              <div className="h-8 w-3/4 bg-[color-mix(in_srgb,var(--ocean-panel)_70%,transparent)] rounded animate-pulse" />
              <div className="h-6 w-1/3 bg-[color-mix(in_srgb,var(--ocean-panel)_70%,transparent)] rounded animate-pulse" />
              <div className="h-10 w-1/2 bg-[color-mix(in_srgb,var(--ocean-panel)_70%,transparent)] rounded animate-pulse" />
              <div className="h-40 w-full bg-[color-mix(in_srgb,var(--ocean-panel)_70%,transparent)] rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen pt-32 pb-16 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[var(--ocean-text)] mb-2">Product not found</h1>
          <p className="text-[var(--ocean-text-secondary)] mb-6">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 rounded-xl text-[var(--ocean-text)] font-semibold bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] cursor-pointer"
          >
            Back Home
          </button>
        </div>
      </div>
    );
  }

  const discount =
    product.mrp && product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  return (
    <div className="min-h-screen pt-32 sm:pt-40 pb-16 bg-linear-to-b from-[var(--ocean-surface-light)] to-[var(--ocean-surface-light)] relative overflow-hidden">
      <div className="ocean-blob ocean-blob-1" />
      <div className="ocean-blob ocean-blob-2" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              ...(product.categories?.[0]
                ? [
                    {
                      label: product.categories[0].name,
                      href: `/category/${product.categories[0].slug}`,
                    },
                  ]
                : []),
              { label: product.name },
            ]}
            className="mb-4"
          />
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-[var(--ocean-text-secondary)] hover:text-[var(--ocean-text)] transition-colors mb-6"
          >
            <ArrowLeft size={20} aria-hidden="true" />
            Back
          </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Images */}
          <div>
            <div className="glass-light rounded-2xl p-4 mb-4 aspect-square relative overflow-hidden bg-[var(--ocean-surface-light)]">
              {activeImage ? (
                <Image
                  src={activeImage}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain p-4"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Package size={64} className="text-[var(--ocean-text-muted)]" aria-hidden="true" />
                </div>
              )}
            </div>
            {(product.images || []).length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.images.map((img) => (
                  <button
                    key={img}
                    onClick={() => setActiveImage(img)}
                    aria-label="Select product image"
                    aria-current={activeImage === img}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden bg-[var(--ocean-surface-light)] border-2 transition-all cursor-pointer shrink-0 ${
                      activeImage === img
                        ? "border-[var(--ocean-panel)]"
                        : "border-transparent hover:border-[var(--ocean-secondary)]"
                    }`}
                  >
                    <Image
                      src={img}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-contain p-1.5"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              {product.categories?.map((c) => (
                <Link
                  key={c._id}
                  href={`/category/${c.slug}`}
                  className="px-2.5 py-1 text-xs font-medium text-[var(--ocean-text)] bg-[var(--ocean-surface-light)] rounded-full hover:bg-[var(--ocean-surface-light)] transition-colors"
                >
                  {c.name}
                </Link>
              ))}
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-[var(--ocean-text)] leading-tight mb-3">
              {product.name}
            </h1>

            {product.brand && (
              <p className="text-[var(--ocean-text-secondary)] mb-4">
                Brand:{" "}
                <span className="font-medium text-[var(--ocean-text)]">{product.brand.name}</span>
              </p>
            )}

            <div className="flex items-baseline gap-3 mb-2 flex-wrap">
              <span className="text-3xl font-bold text-[var(--ocean-text)]">
                {formatCurrency(product.price)}
              </span>
              {product.mrp && product.mrp > product.price && (
                <span className="text-lg text-[var(--ocean-text-muted)] line-through">
                  {formatCurrency(product.mrp)}
                </span>
              )}
              {discount > 0 && (
                <span className="px-2 py-0.5 text-sm font-bold text-[var(--ocean-text)] bg-[var(--ocean-accent)] rounded-full">
                  {discount}% OFF
                </span>
              )}
            </div>

            <div className="mb-6">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                  product.stock > 0
                    ? "bg-[var(--ocean-success)] text-[var(--ocean-on-panel)]"
                    : "bg-[var(--ocean-danger)] text-[var(--ocean-on-panel)]"
                }`}
              >
                {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
              </span>
            </div>

            {/* Quantity + Add */}
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center rounded-xl glass-light">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-3 text-[var(--ocean-text-secondary)] hover:text-[var(--ocean-text)] cursor-pointer min-h-11 min-w-11 inline-flex items-center justify-center"
                >
                  <Minus size={18} aria-hidden="true" />
                </button>
                <span className="w-10 text-center font-semibold text-[var(--ocean-text)]" aria-live="polite">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  aria-label="Increase quantity"
                  className="p-3 text-[var(--ocean-text-secondary)] hover:text-[var(--ocean-text)] cursor-pointer min-h-11 min-w-11 inline-flex items-center justify-center"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAdd}
                disabled={inCart || product.stock === 0}
                className={`flex-1 px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 min-h-12 ${
                  inCart
                    ? "bg-[var(--ocean-success)] text-[var(--ocean-on-panel)] cursor-default"
                    : "text-[var(--ocean-text)] bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] shadow-lg shadow-orange-900/20 hover:shadow-xl active:scale-95 cursor-pointer"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {inCart ? (
                  <>
                    <Check size={20} aria-hidden="true" /> Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart size={20} aria-hidden="true" /> Add to Cart
                  </>
                )}
              </button>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3 mb-8">
              <Link href="/cart">
                <button className="w-full sm:w-auto px-5 py-3 rounded-xl font-semibold glass-light text-[var(--ocean-text)] border border-[color-mix(in_srgb,var(--ocean-panel)_20%,transparent)] hover:shadow-lg transition-all cursor-pointer">
                  View Cart
                </button>
              </Link>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
              <div className="bg-[var(--ocean-panel-2)] rounded-xl p-3 flex items-center gap-2">
                <Truck size={20} className="text-[var(--ocean-accent)] shrink-0" aria-hidden="true" />
                <span className="text-xs text-[var(--ocean-on-panel)]">Delivery available</span>
              </div>
              <div className="bg-[var(--ocean-panel-2)] rounded-xl p-3 flex items-center gap-2">
                <ShieldCheck size={20} className="text-[var(--ocean-accent)] shrink-0" aria-hidden="true" />
                <span className="text-xs text-[var(--ocean-on-panel)]">Genuine products</span>
              </div>
              <div className="bg-[var(--ocean-panel-2)] rounded-xl p-3 flex items-center gap-2">
                <Headphones size={20} className="text-[var(--ocean-accent)] shrink-0" aria-hidden="true" />
                <span className="text-xs text-[var(--ocean-on-panel)]">After-sales support</span>
              </div>
            </div>

            {/* Description */}
            {product.description && (
              <div className="bg-[var(--ocean-panel-2)] rounded-2xl p-5">
                <h2 className="text-lg font-bold text-[var(--ocean-on-panel)] mb-2">Description</h2>
                <p className="text-[var(--ocean-on-panel)] leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            )}
          </div>
        </div>

        <ProductRail
          title="You may also like"
          subtitle="Products in the same category or brand"
          products={initialRelated}
        />
      </div>
    </div>
  );
}
