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

  const cardClass =
    variant === "recommended"
      ? "bg-linear-to-br from-[#7c5431] to-[#5d4428] ring-2 ring-[#e6be68] shadow-lg shadow-amber-900/10 rounded-none"
      : "bg-[#123A2B] rounded-2xl";

  const imageClass = variant === "recommended" ? "rounded-none" : "rounded-2xl";
  const saleBadgeClass =
    variant === "recommended"
      ? "bg-[#16a34a] text-[#F3E3C5]"
      : "bg-[#fdba74] text-[#0E2A20]";
  const addButtonClass =
    variant === "recommended"
      ? "text-[#F3E3C5] bg-linear-to-r from-[#22c55e] to-[#16a34a]"
      : "text-[#0E2A20] bg-linear-to-r from-[#fdba74] to-[#f59e0b]";

  return (
    <div
      className={`${cardClass} p-3 sm:p-4 hover:shadow-2xl hover:shadow-green-900/20 transition-all duration-300 group flex flex-col`}
    >
      {/* Image */}
      <Link
        href={`/product/${product.slug}`}
        className={`block relative w-full aspect-square mb-4 ${imageClass} overflow-hidden bg-[#F3E3C5]/10`}
      >
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Package size={32} className="text-[#F3E3C5]/40" aria-hidden="true" />
          </div>
        )}
        {discount > 0 && (
          <span className={`absolute top-2 left-2 ${saleBadgeClass} text-xs font-bold px-2 py-1 rounded-full`}>
            {discount}% OFF
          </span>
        )}
        {inCart && (
          <div className="absolute top-2 right-2 size-6 bg-[#16a34a] rounded-full flex items-center justify-center shadow-lg">
            <Check size={14} className="text-[#F3E3C5]" aria-hidden="true" />
          </div>
        )}
      </Link>

      {/* Product Info */}
      <div className="space-y-2 flex-1 flex flex-col">
        <div className="flex flex-wrap gap-1.5">
          {(product.categories || []).slice(0, 2).map((c) => (
            <span
              key={c._id}
              className="inline-block px-2 py-0.5 text-xs font-medium text-[#fde0c3] bg-[#F3E3C5]/10 rounded-full"
            >
              {c.name}
            </span>
          ))}
          {product.featured && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium text-[#fcd34d] bg-[#F3E3C5]/10 rounded-full">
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
          <p className="text-xs text-[#D2C096]">{product.brand.name}</p>
        )}

        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-lg font-bold text-[#F3E3C5]">
            {formatCurrency(product.price)}
          </span>
          {product.mrp && product.mrp > product.price && (
            <span className="text-sm text-[#EAD8B5]/70 line-through">
              {formatCurrency(product.mrp)}
            </span>
          )}
        </div>

        <div className="mt-auto pt-3">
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
            className={`w-full px-3.5 py-2 rounded-xl font-medium transition-all duration-300 text-xs sm:text-sm flex items-center justify-center gap-2 ${
              inCart
                ? "bg-[#16a34a] text-[#F3E3C5] cursor-default"
                : `${addButtonClass} hover:shadow-lg hover:-translate-y-0.5 active:scale-95 cursor-pointer`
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