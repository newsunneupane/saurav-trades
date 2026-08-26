"use client";

import { useState } from "react";
import Link from "next/link";
import { Folder, ChevronDown, ExternalLink } from "lucide-react";
import { buildCategoryTree, type CategoryNode } from "@/lib/utils";
import type { CategoryDTO } from "@/lib/types";

interface Props {
  initialCategories: CategoryDTO[];
}

export default function CategoriesList({ initialCategories }: Props) {
  const [categories] = useState<CategoryDTO[]>(initialCategories ?? []);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const tree = buildCategoryTree(categories);

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const renderNode = (node: CategoryNode, depth: number) => {
    const isOpen = expanded.has(node._id);
    const hasChildren = node.children.length > 0;

    const cardBg =
      depth === 0
        ? "bg-[var(--ocean-surface-light)]"
        : depth === 1
          ? "bg-[var(--ocean-surface-light)]"
          : "bg-[var(--ocean-surface)]";
    const iconBg =
      depth === 0
        ? "bg-[var(--ocean-panel-2)] text-[var(--ocean-accent)]"
        : depth === 1
          ? "bg-[var(--ocean-secondary)] text-[var(--ocean-accent)]"
          : "bg-[var(--ocean-accent-dark)] text-[var(--ocean-on-panel)]";
    const iconSize = depth === 0 ? 18 : depth === 1 ? 15 : 13;
    const boxSize = depth === 0 ? "h-10 w-10" : depth === 1 ? "h-8 w-8" : "h-6 w-6";
    const titleClass =
      depth === 0
        ? "text-[var(--ocean-text)] text-base sm:text-lg"
        : depth === 1
          ? "text-[var(--ocean-text)] text-sm sm:text-base"
          : "text-[var(--ocean-text-secondary)] text-sm";
    const rowPad =
      depth === 0 ? "px-4 sm:px-5 py-4" : depth === 1 ? "px-4 py-3" : "px-3 py-2";
    const borderHover =
      depth === 0
        ? "hover:bg-[color-mix(in_srgb,var(--ocean-surface)_50%,transparent)]"
        : depth === 1
          ? "hover:bg-[color-mix(in_srgb,var(--ocean-surface)_70%,transparent)]"
          : "hover:bg-[color-mix(in_srgb,var(--ocean-surface-light)_70%,transparent)]";

    return (
      <div key={node._id} className={`${cardBg} border border-[color-mix(in_srgb,var(--ocean-panel)_15%,transparent)] rounded-2xl overflow-hidden shadow-sm`}>
        <button
          type="button"
          onClick={() => hasChildren && toggle(node._id)}
          aria-expanded={isOpen}
          className={`w-full flex items-center gap-3 text-left cursor-pointer ${rowPad} ${borderHover} transition-colors`}
        >
          <div className={`flex ${boxSize} shrink-0 items-center justify-center rounded-lg ${iconBg}`}>
            <Folder size={iconSize} aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className={`font-bold ${titleClass} truncate`}>
              {node.name}
            </h3>
            {hasChildren && (
              <p className="text-xs text-[var(--ocean-text-muted)]">{node.children.length} sub-categories</p>
            )}
          </div>
          <Link
            href={`/category/${node.slug}`}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-[var(--ocean-accent-dark)] hover:bg-[var(--ocean-panel-2)] hover:text-[var(--ocean-on-panel)] transition-colors"
          >
            Browse <ExternalLink size={12} aria-hidden="true" />
          </Link>
          {hasChildren && (
            <ChevronDown
              size={depth === 0 ? 16 : 14}
              aria-hidden="true"
              className={`shrink-0 text-[var(--ocean-text-muted)] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
            />
          )}
        </button>

        {hasChildren && isOpen && (
          <div className={`${depth === 0 ? "border-t-2" : "border-t"} border-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] px-3 sm:px-4 py-3 space-y-2`}>
            {node.children.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="pt-32 sm:pt-40 pb-16 relative overflow-hidden bg-linear-to-b from-[var(--ocean-surface-light)] to-[var(--ocean-surface-light)]">
      <div className="ocean-blob ocean-blob-1" />
      <div className="ocean-blob ocean-blob-2" />
      <div className="mx-auto max-w-4xl px-4 sm:px-6 relative z-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-bold text-[var(--ocean-text)]">Categories</h1>
          <p className="mt-4 text-lg text-[var(--ocean-text-secondary)]">
            Tap a category to open its sub-categories
          </p>
        </div>

        {tree.length === 0 ? (
          <p className="text-center text-[var(--ocean-text-secondary)] py-20">
            No categories available yet.
          </p>
        ) : (
          <div className="space-y-3">
            {tree.map((node) => renderNode(node, 0))}
          </div>
        )}
      </div>
    </section>
  );
}