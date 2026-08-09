"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  IconCompass,
  IconX,
  IconChevronDown,
  IconChevronRight,
  IconFolder,
  IconCurrencyRupee,
  IconTag,
} from "@tabler/icons-react";
import { buildCategoryTree, type CategoryNode } from "@/lib/utils";
import type { BrandDTO, CategoryDTO } from "@/lib/types";

interface Props {
  categories: CategoryDTO[];
  onClose: () => void;
}

type ActiveFilter = "categories" | "price" | "brands";

const TAB_ITEMS: {
  id: ActiveFilter;
  label: string;
  shortLabel: string;
  icon: typeof IconFolder;
}[] = [
  { id: "categories", label: "Filter by Categories", shortLabel: "Categories", icon: IconFolder },
  { id: "price", label: "Filter by Price", shortLabel: "Price", icon: IconCurrencyRupee },
  { id: "brands", label: "Filter by Brands", shortLabel: "Brands", icon: IconTag },
];

export default function ExploreOverlay({ categories, onClose }: Props) {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("categories");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [brands, setBrands] = useState<BrandDTO[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<Set<string>>(new Set());

  const tree = buildCategoryTree(categories);

  useEffect(() => {
    fetch("/api/brands")
      .then((res) => res.json())
      .then((data) => setBrands(data.brands || []))
      .catch(() => setBrands([]));
  }, []);

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const renderCategoryNode = (node: CategoryNode) => {
    const isExpanded = expanded.has(node._id);
    const isSelected = selectedCategory === node._id;
    return (
      <div key={node._id}>
        <div className="flex items-center gap-1 rounded-lg">
          <button
            type="button"
            onClick={() => toggleExpand(node._id)}
            aria-label={isExpanded ? "Collapse" : "Expand"}
            aria-expanded={isExpanded}
            className="p-1 rounded-md text-[#78716c] hover:text-[#b45309] hover:bg-[#EAD9B5] cursor-pointer"
          >
            {node.children.length > 0 ? (
              isExpanded ? (
                <IconChevronDown size={14} aria-hidden="true" />
              ) : (
                <IconChevronRight size={14} aria-hidden="true" />
              )
            ) : (
              <span className="block w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() =>
              setSelectedCategory((prev) => (prev === node._id ? null : node._id))
            }
            aria-pressed={isSelected}
            className={`flex-1 rounded-lg px-2 py-1 text-left text-sm cursor-pointer transition-colors ${
              isSelected
                ? "bg-[#0E2A20] text-[#F3E3C5] font-semibold"
                : "text-[#57534e] hover:bg-green-50"
            }`}
          >
            {node.name}
          </button>
        </div>
        {node.children.length > 0 && isExpanded && (
          <div className="pl-4">{node.children.map(renderCategoryNode)}</div>
        )}
      </div>
    );
  };

  const toggleBrand = (id: string) => {
    setSelectedBrands((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const hasFilters =
    !!selectedCategory || !!priceMin || !!priceMax || selectedBrands.size > 0;

  const clearAll = () => {
    setSelectedCategory(null);
    setPriceMin("");
    setPriceMax("");
    setSelectedBrands(new Set());
  };

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (selectedCategory) {
      const cat = categories.find((c) => c._id === selectedCategory);
      if (cat?.slug) params.set("cat", cat.slug);
    }
    if (priceMin) params.set("min", priceMin);
    if (priceMax) params.set("max", priceMax);
    if (selectedBrands.size > 0) {
      const slugs = brands
        .filter((b) => selectedBrands.has(b._id))
        .map((b) => b.slug)
        .filter(Boolean);
      if (slugs.length > 0) params.set("brand", slugs.join(","));
    }
    onClose();
    const qs = params.toString();
    router.push(qs ? `/search?${qs}` : "/search");
  };

  const onTabListKeyDown = (e: React.KeyboardEvent) => {
    const ids = TAB_ITEMS;
    const idx = ids.findIndex((t) => t.id === activeFilter);
    let nextIndex = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIndex = (idx + 1) % ids.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIndex = (idx - 1 + ids.length) % ids.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = ids.length - 1;
    }
    if (nextIndex >= 0) {
      e.preventDefault();
      const next = ids[nextIndex];
      setActiveFilter(next.id);
      document.getElementById(`explore-tab-${next.id}`)?.focus();
    }
  };

  return (
    <div className="relative">
      {/* Blobs for depth */}
      <div className="ocean-blob ocean-blob-1 opacity-20" />
      <div className="ocean-blob ocean-blob-2 opacity-20" />

      {/* Header */}
      <div className="relative sticky top-0 z-10 flex items-start justify-between gap-4 p-6 sm:p-8 md:p-10 bg-[#EEDFC0]/95 backdrop-blur border-b border-[#0E2A20]/10">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#b45309]">
            <IconCompass size={15} aria-hidden="true" />
            Explore
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#0E2A20]">
            Explore Saurav Trades
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#57534e]">
            Pick a filter, then apply to see matching products.
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close explore menu"
          className="shrink-0 inline-flex items-center justify-center min-w-11 min-h-11 rounded-full glass-light text-[#0E2A20] hover:text-[#b45309] hover:bg-[#EAD9B5] transition-all cursor-pointer"
        >
          <IconX size={22} aria-hidden="true" />
        </button>
      </div>

      <div className="lg:grid lg:grid-cols-[19rem_1fr]">
        {/* Filter types */}
        <aside
          role="tablist"
          aria-label="Filter options"
          onKeyDown={onTabListKeyDown}
          className="p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-[#0E2A20]/10 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-widest text-[#0E2A20]">
              Filters
            </h3>
            {hasFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="text-xs font-medium text-[#be123c] hover:underline cursor-pointer"
              >
                Clear all
              </button>
            )}
          </div>

          {/* Desktop tab list */}
          <div className="space-y-2 hidden lg:block">
            {TAB_ITEMS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`explore-tab-${tab.id}`}
                aria-selected={activeFilter === tab.id}
                aria-controls={`explore-panel-${tab.id}`}
                onClick={() => setActiveFilter(tab.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                  activeFilter === tab.id
                    ? "bg-[#0E2A20] text-[#F3E3C5]"
                    : "text-[#57534e] hover:bg-green-50 hover:text-[#0E2A20]"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <tab.icon
                    size={17}
                    aria-hidden="true"
                    className={activeFilter === tab.id ? "text-[#fdba74]" : "text-[#948E71]"}
                  />
                  <span>{tab.label}</span>
                </span>
                <IconChevronRight
                  size={16}
                  aria-hidden="true"
                  className={
                    activeFilter === tab.id
                      ? "text-[#fdba74]"
                      : "text-[#a3a39b] group-hover:text-[#0E2A20]"
                  }
                />
              </button>
            ))}
          </div>

          {/* Mobile pill row */}
          <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1 lg:hidden">
            {TAB_ITEMS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`explore-tab-${tab.id}`}
                aria-selected={activeFilter === tab.id}
                aria-controls={`explore-panel-${tab.id}`}
                onClick={() => setActiveFilter(tab.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  activeFilter === tab.id
                    ? "bg-[#0E2A20] text-[#F3E3C5]"
                    : "glass-light text-[#0E2A20] hover:text-[#b45309]"
                }`}
              >
                <tab.icon size={14} aria-hidden="true" />
                {tab.shortLabel}
              </button>
            ))}
          </div>
        </aside>

        {/* Active panel */}
        <div className="p-6 sm:p-8">
          {activeFilter === "categories" && (
            <section
              role="tabpanel"
              id="explore-panel-categories"
              aria-labelledby="explore-tab-categories"
            >
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#948E71]">
                Filter by Category
              </h4>
              <div className="max-h-80 overflow-y-auto pr-1 space-y-0.5">
                {tree.map(renderCategoryNode)}
              </div>
            </section>
          )}

          {activeFilter === "price" && (
            <section
              role="tabpanel"
              id="explore-panel-price"
              aria-labelledby="explore-tab-price"
            >
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#948E71]">
                Filter by Price (₹)
              </h4>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  placeholder="From"
                  value={priceMin}
                  onChange={(e) => setPriceMin(e.target.value)}
                  aria-label="Min price"
                  className="w-full min-w-0 rounded-xl border border-[#0E2A20]/15 bg-[#F3EAD4] px-3 py-2 text-sm text-[#1c332a] focus:ring-2 focus:ring-[#fdba74]/60 focus:outline-none"
                />
                <span className="text-[#78716c]">–</span>
                <input
                  type="number"
                  min="0"
                  placeholder="To"
                  value={priceMax}
                  onChange={(e) => setPriceMax(e.target.value)}
                  aria-label="Max price"
                  className="w-full min-w-0 rounded-xl border border-[#0E2A20]/15 bg-white px-3 py-2 text-sm text-[#1c332a] focus:ring-2 focus:ring-[#fdba74]/60 focus:outline-none"
                />
              </div>
            </section>
          )}

          {activeFilter === "brands" && (
            <section
              role="tabpanel"
              id="explore-panel-brands"
              aria-labelledby="explore-tab-brands"
            >
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#948E71]">
                Filter by Brand
              </h4>
              <div className="brand-scrollbar max-h-80 overflow-y-auto pr-1 space-y-1">
                {brands.length === 0 && (
                  <p className="text-sm text-[#78716c]">Loading brands…</p>
                )}
                {brands.map((b) => {
                  const checked = selectedBrands.has(b._id);
                  return (
                    <label
                      key={b._id}
                      className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm cursor-pointer transition-colors text-[#57534e] hover:bg-green-50"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleBrand(b._id)}
                        className="size-4 accent-[#0E2A20] cursor-pointer"
                      />
                      <span className={checked ? "font-semibold text-[#0E2A20]" : ""}>
                        {b.name}
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Apply footer */}
      <div className="sticky bottom-0 z-10 flex items-center justify-end gap-3 border-t border-[#0E2A20]/10 bg-[#EEDFC0]/95 backdrop-blur p-4 sm:p-6">
        <button
          type="button"
          onClick={clearAll}
          className="rounded-full px-5 py-2.5 text-sm font-medium text-[#57534e] hover:bg-green-50 cursor-pointer"
        >
          Clear all
        </button>
        <button
          type="button"
          onClick={applyFilters}
          className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-[#fdba74] to-[#f59e0b] px-6 py-2.5 text-sm font-semibold text-[#0E2A20] shadow-lg shadow-orange-900/20 hover:shadow-xl active:scale-95 transition-all cursor-pointer"
        >
          Apply &amp; view products
          <IconChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}