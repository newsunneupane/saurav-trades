"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Check, Package, Sparkles } from "lucide-react";
import { useCart } from "./cartContext";
import { formatCurrency } from "@/lib/utils";
import type { ProductDTO } from "@/lib/types";

export default function ProductCard({
  product,
  variant = "default",
}: {
  product: ProductDTO;
  variant?: "default" | "recommended";
}) {
  const { addToCart, isInCart } = useCart();
  const inCart = isInCart(product._id);
  const image = product.images?.[0];
  const discount =
    product.mrp && product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  const isRecommended = variant === "recommended";

  const cardClass = isRecommended
    ? "bg-linear-to-br from-[#123A2B] to-[#0E2A20] ring-1 ring-[#e6be68]/50"
    : "bg-linear-to-b from-[#123A2B] to-[#0E2A20]";

  const imageTileClass = isRecommended
    ? "bg-linear-to-br from-[#F3E3C5]/15 to-[#e6be68]/5"
    : "bg-linear-to-br from-[#F3E3C5]/10 to-[#2a5a44]/10";

  const saleBadgeClass = isRecommended
    ? "bg-linear-to-r from-[#e6be68] to-[#d9a13a] text-[#0E2A20] shadow-[0_4px_14px_rgba(217,161,58,0.35)]"
    : "bg-linear-to-r from-[#fdba74] to-[#f59e0b] text-[#0E2A20] shadow-[0_4px_14px_rgba(245,158,11,0.35)]";

  const addButtonClass = isRecommended
    ? "text-[#0E2A20] bg-linear-to-r from-[#e6be68] to-[#d9a13a] hover:shadow-[0_0_18px_rgba(230,190,104,0.4)]"
    : "text-[#0E2A20] bg-linear-to-r from-[#fdba74] to-[#f59e0b] hover:shadow-[0_0_18px_rgba(253,186,116,0.4)]";

  return (
    <div
      className={`${cardClass} relative overflow-hidden rounded-2xl border border-white/10 p-3 sm:p-4 shadow-lg shadow-green-950/20 transition-all duration-300 group flex flex-col hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-black/30 ${
        isRecommended
          ? "hover:ring-[#e6be68]/70"
          : "hover:ring-[#fdba74]/40"
      } hover:ring-2`}
    >
      {/* Top accent line */}
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-0.5 bg-linear-to-r ${
          isRecommended
            ? "from-[#e6be68] via-[#fcd34d] to-[#e6be68] opacity-70"
            : "from-[#fdba74] via-[#fcd34d] to-[#fdba74] opacity-60"
        } transition-opacity duration-300 group-hover:opacity-100`}
      />

      {/* Image */}
      <Link
        href={`/product/${product.slug}`}
        className={`block relative w-full aspect-square mb-4 rounded-xl overflow-hidden ${imageTileClass} ring-1 ring-white/10`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(253,186,116,0.18),transparent_70%)]"
        />
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain p-3 transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Package size={32} className="text-[#F3E3C5]/40" aria-hidden="true" />
          </div>
        )}
        {discount > 0 && (
          <span
            className={`absolute top-2 left-2 ${saleBadgeClass} text-[11px] font-bold px-2.5 py-1 rounded-full backdrop-blur-sm`}
          >
            {discount}% OFF
          </span>
        )}
        {inCart && (
          <div className="absolute top-2 right-2 size-6 bg-linear-to-br from-[#22c55e] to-[#16a34a] rounded-full flex items-center justify-center shadow-lg shadow-green-900/40">
            <Check size={14} className="text-white" aria-hidden="true" />
          </div>
        )}
      </Link>

      {/* Product Info */}
      <div className="space-y-1.5 flex-1 flex flex-col">
        <div className="hidden sm:flex flex-wrap gap-1.5">
          {(product.categories || []).slice(0, 2).map((c) => (
            <span
              key={c._id}
              className="inline-block px-2 py-0.5 text-[11px] font-medium text-[#fde0c3] bg-[#F3E3C5]/10 rounded-full ring-1 ring-[#F3E3C5]/10"
            >
              {c.name}
            </span>
          ))}
          {product.featured && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-[#fcd34d] bg-[#F3E3C5]/10 rounded-full ring-1 ring-[#F3E3C5]/10">
              <Sparkles size={11} aria-hidden="true" /> Featured
            </span>
          )}
        </div>

        <Link href={`/product/${product.slug}`}>
          <h3 className="text-base font-semibold text-[#F3E3C5] line-clamp-2 min-h-12 hover:text-[#fdba74] transition-colors">
            {product.name}
          </h3>
        </Link>

        {product.brand && (
          <p className="text-[11px] uppercase tracking-widest text-[#D2C096]/80">
            {product.brand.name}
          </p>
        )}

        <div className="flex items-baseline gap-2 mt-1">
          <span
            className={`text-lg font-bold ${
              isRecommended ? "text-[#fcd34d]" : "text-[#F3E3C5]"
            }`}
          >
            {formatCurrency(product.price)}
          </span>
          {product.mrp && product.mrp > product.price && (
            <span className="text-sm text-[#EAD8B5]/60 line-through">
              {formatCurrency(product.mrp)}
            </span>
          )}
        </div>

        <div
          className={`mt-auto pt-3 ${
            variant === "default" ? "border-t border-white/10" : ""
          }`}
        >
          <button
            onClick={() =>
              addToCart({
                productId: product._id,
                name: product.name,
                slug: product.slug,
                imageurl: image || "",
                price: product.price,
                mrp: product.mrp,
                category: product.categories?.[0]?.name || "General",
              })
            }
            disabled={inCart}
            className={`w-full min-h-10 px-3.5 py-2 rounded-xl font-medium transition-all duration-300 text-xs sm:text-sm flex items-center justify-center gap-2 ${
              inCart
                ? "bg-linear-to-r from-[#22c55e] to-[#16a34a] text-white shadow-lg shadow-green-900/30 cursor-default"
                : `${addButtonClass} hover:-translate-y-0.5 active:scale-95 cursor-pointer`
            }`}
          >
            {inCart ? (
              <>
                <Check size={16} aria-hidden="true" />
                Added to Cart
              </>
            ) : (
              <>
                <ShoppingCart size={16} aria-hidden="true" />
                Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}