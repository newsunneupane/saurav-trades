"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { Search, ChevronLeft, ChevronRight, ChevronDown, Package, X } from "lucide-react";
import ProductCard from "./product-card";
import type { BrandDTO, CategoryDTO, ProductDTO } from "@/lib/types";

const ITEMS_PER_PAGE = 9;

interface CategoryNodeUI {
  _id: string;
  name: string;
  slug: string;
  depth: number;
  children: CategoryNodeUI[];
}

function buildTree(categories: CategoryDTO[]): CategoryNodeUI[] {
  const map = new Map<string, CategoryNodeUI>();
  const roots: CategoryNodeUI[] = [];

  categories
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .forEach((c) => map.set(c._id, { ...c, depth: 0, children: [] }));

  const assign = (node: CategoryNodeUI, parentId: string | null, depth: number) => {
    node.depth = depth;
    if (parentId && map.has(parentId)) {
      map.get(parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
    const kids = categories.filter((c) => c.parentId === node._id);
    for (const k of kids) {
      const child = map.get(k._id);
      if (child) assign(child, node._id, depth + 1);
    }
  };

  categories.forEach((c) => {
    const node = map.get(c._id);
    if (node && (node as { assigned?: boolean }).assigned) return;
    if (!c.parentId || !map.has(c.parentId)) {
      assign(node!, c.parentId || null, 0);
    }
  });
  map.forEach((node) => {
    if (!node.depth && !roots.includes(node)) assign(node, null, 0);
  });

  return roots;
}

function getDescendantIds(categories: CategoryDTO[], id: string): string[] {
  const children = new Map<string, string[]>();
  categories.forEach((c) => {
    if (c.parentId) {
      const list = children.get(c.parentId) ?? [];
      list.push(c._id);
      children.set(c.parentId, list);
    }
  });
  const result: string[] = [];
  const queue = [id];
  while (queue.length) {
    const current = queue.shift()!;
    result.push(current);
    queue.push(...(children.get(current) ?? []));
  }
  return result;
}

interface Props {
  initialProducts?: ProductDTO[];
  initialCategories?: CategoryDTO[];
  initialBrands?: BrandDTO[];
  initialCategorySlug?: string;
  initialBrandSlug?: string;
  initialPriceMin?: string;
  initialPriceMax?: string;
  initialBrandSlugs?: string[];
  initialSearchQuery?: string;
  title?: string;
  subtitle?: string;
  featuredOnly?: boolean;
  compact?: boolean;
  pageHeader?: boolean;
}

export default function ProductListing({
  initialProducts,
  initialCategories,
  initialBrands,
  initialCategorySlug,
  initialBrandSlug,
  initialPriceMin,
  initialPriceMax,
  initialBrandSlugs,
  initialSearchQuery,
  title = "Our Products",
  subtitle = "Discover quality products for your everyday needs",
  featuredOnly = false,
  compact = false,
  pageHeader = false,
}: Props) {
  const hasInitial = Array.isArray(initialProducts);
  const [products, setProducts] = useState<ProductDTO[]>(initialProducts ?? []);
  const [categories, setCategories] = useState<CategoryDTO[]>(initialCategories ?? []);
  const [brands, setBrands] = useState<BrandDTO[]>(initialBrands ?? []);
  const [loading, setLoading] = useState(!hasInitial);

  const [searchQuery, setSearchQuery] = useState(initialSearchQuery ?? "");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [expandedCats, setExpandedCats] = useState<Set<string>>(new Set());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingCategory, setPendingCategory] = useState<string | null>(null);
  const [pendingBrands, setPendingBrands] = useState<string[]>([]);
  const [sortKey, setSortKey] = useState<"featured" | "price_asc" | "price_desc" | "newest">("featured");
  const resultsSearchRef = useRef<HTMLInputElement>(null);

  const loadData = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (featuredOnly) params.set("featured", "1");
      const [productsRes, categoriesRes, brandsRes] = await Promise.all([
        fetch(`/api/products?${params}`),
        fetch("/api/categories"),
        fetch("/api/brands"),
      ]);
      const [productsData, categoriesData, brandsData] = await Promise.all([
        productsRes.json(),
        categoriesRes.json(),
        brandsRes.json(),
      ]);
      setProducts(productsData.products || []);
      setCategories(categoriesData.categories || []);
      setBrands(brandsData.brands || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [featuredOnly]);

  useEffect(() => {
    if (!hasInitial) loadData();
  }, [hasInitial, loadData]);

  useEffect(() => {
    if (initialCategorySlug && categories.length > 0) {
      const cat = categories.find((c) => c.slug === initialCategorySlug);
      if (cat) {
        setSelectedCategory(cat._id);
        const ancestors: string[] = [cat._id];
        const byId = new Map(categories.map((c) => [c._id, c]));
        let cursor = cat.parentId;
        while (cursor) {
          ancestors.push(cursor);
          const parent = byId.get(cursor);
          cursor = parent?.parentId ?? null;
        }
        setExpandedCats((prev) => new Set([...prev, ...ancestors]));
      }
    }
  }, [initialCategorySlug, categories]);

  useEffect(() => {
    if (initialBrandSlug && brands.length > 0) {
      const b = brands.find((x) => x.slug === initialBrandSlug);
      if (b) setSelectedBrands([b._id]);
    }
  }, [initialBrandSlug, brands]);

  useEffect(() => {
    if (initialPriceMin) setPriceMin(initialPriceMin);
  }, [initialPriceMin]);

  useEffect(() => {
    if (initialPriceMax) setPriceMax(initialPriceMax);
  }, [initialPriceMax]);

  useEffect(() => {
    if (initialBrandSlugs && initialBrandSlugs.length > 0 && brands.length > 0) {
      const ids = initialBrandSlugs
        .map((slug) => brands.find((b) => b.slug === slug)?._id)
        .filter((id): id is string => Boolean(id));
      if (ids.length > 0) setSelectedBrands(ids);
    }
  }, [initialBrandSlugs, brands]);

  const tree = useMemo(() => buildTree(categories), [categories]);

  const selectedCategoryIds = useMemo(() => {
    if (!selectedCategory) return null;
    return new Set(getDescendantIds(categories, selectedCategory));
  }, [categories, selectedCategory]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesCategory =
        !selectedCategoryIds ||
        (product.categories || []).some((c) => selectedCategoryIds.has(c._id));
      const matchesBrand =
        selectedBrands.length === 0 ||
        (product.brand?._id && selectedBrands.includes(product.brand._id));
      const min = priceMin ? Number(priceMin) : NaN;
      const max = priceMax ? Number(priceMax) : NaN;
      const matchesPrice =
        (Number.isNaN(min) || product.price >= min) &&
        (Number.isNaN(max) || product.price <= max);
      return matchesSearch && matchesCategory && matchesBrand && matchesPrice;
    });
  }, [products, searchQuery, selectedCategoryIds, selectedBrands, priceMin, priceMax]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedBrands, priceMin, priceMax, sortKey]);

  const sortedProducts = useMemo(() => {
    const list = filteredProducts.slice();
    if (sortKey === "price_asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortKey === "price_desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortKey === "newest") {
      list.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    }
    return list;
  }, [filteredProducts, sortKey]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return sortedProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedProducts, safePage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const activeCategoryName = selectedCategory
    ? categories.find((c) => c._id === selectedCategory)?.name
    : null;
  const activeBrandNames = selectedBrands
    .map((id) => brands.find((b) => b._id === id)?.name)
    .filter((n): n is string => Boolean(n));

  const hasFilters =
    searchQuery || selectedCategory || selectedBrands.length > 0 || !!priceMin || !!priceMax;

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory(null);
    setSelectedBrands([]);
    setPriceMin("");
    setPriceMax("");
  };

  const toggleExpand = (id: string) => {
    setExpandedCats((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const openDrawer = () => {
    setPendingCategory(selectedCategory);
    setPendingBrands(selectedBrands);
    setSidebarOpen(true);
  };

  const applyFilters = () => {
    setSelectedCategory(pendingCategory);
    setSelectedBrands(pendingBrands);
    setSidebarOpen(false);
  };

  const cancelDrawer = () => {
    setSidebarOpen(false);
  };

  const togglePendingBrand = (id: string) => {
    setPendingBrands((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const hasPendingFilters =
    pendingCategory !== null || pendingBrands.length > 0;

  const clearPendingFilters = () => {
    setPendingCategory(null);
    setPendingBrands([]);
  };

  const renderCategoryNode = (
    node: CategoryNodeUI,
    selectedId: string | null,
    onSelect: (id: string | null) => void
  ) => {
    const isExpanded = expandedCats.has(node._id);
    const hasChildren = node.children.length > 0;
    const isSelected = selectedId === node._id;
    return (
      <div key={node._id}>
        <div className="flex items-center gap-1">
          {hasChildren ? (
            <button
              onClick={() => toggleExpand(node._id)}
              aria-label={`Expand ${node.name}`}
              aria-expanded={isExpanded}
              className="p-1 text-[#78716c] hover:text-[#0E2A20] cursor-pointer"
            >
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={`transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
              />
            </button>
          ) : (
            <span className="w-6" />
          )}
          <button
            onClick={() => {
              if (isSelected) {
                onSelect(null);
                setExpandedCats((prev) => {
                  const next = new Set(prev);
                  next.delete(node._id);
                  return next;
                });
              } else {
                onSelect(node._id);
                setExpandedCats((prev) => {
                  const next = new Set(prev);
                  next.add(node._id);
                  return next;
                });
              }
            }}
            aria-pressed={isSelected}
            className={`flex-1 text-left text-sm py-1.5 rounded-lg px-2 cursor-pointer transition-colors ${
              isSelected
                ? "bg-[#0E2A20] text-[#F3E3C5] font-semibold"
                : "text-[#57534e] hover:bg-green-50 hover:text-[#0E2A20]"
            }`}
            style={{ paddingLeft: node.depth * 8 + 8 }}
          >
            {node.name}
          </button>
        </div>
        {hasChildren && isExpanded && (
          <div className="pl-3">
            {node.children.map((child) =>
              renderCategoryNode(child, selectedId, onSelect)
            )}
          </div>
        )}
      </div>
    );
  };

  const renderCategoryTree = (
    selectedId: string | null,
    onSelect: (id: string | null) => void
  ) => tree.map((node) => renderCategoryNode(node, selectedId, onSelect));

  const sidebarContent = (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <h3 className="text-sm font-bold text-[#0E2A20] uppercase tracking-wide mb-3 px-2">
          Categories
        </h3>
        <button
          onClick={() => {
            setSelectedCategory(null);
            setSidebarOpen(false);
          }}
          aria-pressed={!selectedCategory}
          className={`w-full text-left text-sm py-1.5 rounded-lg px-2 cursor-pointer transition-colors ${
            !selectedCategory
              ? "bg-[#0E2A20] text-[#F3E3C5] font-semibold"
              : "text-[#57534e] hover:bg-green-50"
          }`}
        >
          All Categories
        </button>
        {renderCategoryTree(selectedCategory, (id) => setSelectedCategory(id))}
      </div>

      {/* Brands */}
      <div className="border-t border-[#0E2A20]/10 pt-5">
        <h3 className="text-sm font-bold text-[#0E2A20] uppercase tracking-wide mb-3 px-2">
          Brands
        </h3>
        <div className="space-y-1">
          {brands.map((b) => (
            <button
              key={b._id}
              onClick={() => {
                setSelectedBrands((prev) =>
                  prev.includes(b._id)
                    ? prev.filter((id) => id !== b._id)
                    : [...prev, b._id]
                );
              }}
              aria-pressed={selectedBrands.includes(b._id)}
              className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-sm cursor-pointer transition-colors ${
                selectedBrands.includes(b._id)
                  ? "bg-[#0E2A20] text-[#F3E3C5] font-semibold"
                  : "text-[#57534e] hover:bg-green-50"
              }`}
            >
              <span>{b.name}</span>
              {typeof b.productCount === "number" && (
                <span className="text-xs text-[#a3a39b]">{b.productCount}</span>
              )}
            </button>
          ))}
          {brands.length === 0 && (
            <p className="text-sm text-[#78716c] px-2">No brands yet</p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <section
      id="products"
      className="py-16 relative overflow-hidden bg-linear-to-b from-[#F0DFC2] to-[#F3EAD4]"
    >
      <div className="ocean-blob ocean-blob-1" />
      <div className="ocean-blob ocean-blob-2" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
        <div className="flex gap-6">
          {/* Sidebar - Desktop */}
          {!compact && (
            <aside className="hidden lg:block w-64 shrink-0">
              <div className="sticky top-24 rounded-2xl p-5 bg-white ring-1 ring-[#0E2A20]/10 shadow-sm">{sidebarContent}</div>
            </aside>
          )}

          {/* Main */}
          <div className="flex-1 min-w-0">
            {/* Results header + sort */}
            {pageHeader && (
              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#0E2A20]">{title}</h1>
                  {subtitle && <p className="mt-1 text-sm text-[#57534e]">{subtitle}</p>}
                </div>
                {filteredProducts.length > 0 && (
                  <label className="hidden md:flex shrink-0 items-center gap-2 text-sm text-[#57534e]">
                    Sort by
                    <span className="relative inline-flex items-center">
                      <select
                        value={sortKey}
                        onChange={(e) =>
                          setSortKey(
                            e.target.value as "featured" | "price_asc" | "price_desc" | "newest"
                          )
                        }
                        aria-label="Sort results"
                        className="appearance-none rounded-xl border-0 bg-[#F3EAD4] py-2.5 pl-3 pr-8 text-sm font-medium text-[#0E2A20] outline-none focus:ring-2 focus:ring-[#fdba74]/60 cursor-pointer"
                      >
                        <option value="featured">Featured</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                        <option value="newest">Newest Arrivals</option>
                      </select>
                      <ChevronDown
                        size={16}
                        aria-hidden="true"
                        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#948E71]"
                      />
                    </span>
                  </label>
                )}
              </div>
            )}

            {/* Filters */}
            <div className="mb-2 md:mb-8 flex flex-col md:flex-row gap-2 md:gap-4 items-start">
              <div className="flex-1 w-full">
                <div className="flex items-stretch rounded-xl bg-white ring-1 ring-[#0E2A20]/25 transition-shadow focus-within:ring-2 focus-within:ring-[#fdba74]">
                  <div className="relative flex min-w-0 flex-1 items-center">
                    <Search
                      size={16}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 text-[#948E71]"
                    />
                    <input
                      ref={resultsSearchRef}
                      type="search"
                      placeholder="Search products..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      aria-label="Search products"
                      className="w-full appearance-none bg-transparent pl-9 pr-2.5 py-2 text-sm text-[#0E2A20] outline-none placeholder:text-[#948E71]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => resultsSearchRef.current?.focus()}
                    aria-label="Search products"
                    className="inline-flex shrink-0 items-center justify-center rounded-r-xl bg-linear-to-r from-[#fdba74] to-[#f59e0b] px-4 sm:px-5 text-[#0E2A20] transition-all hover:to-[#d97706] active:scale-95 cursor-pointer"
                  >
                    <Search size={17} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                {/* Desktop sort (non-paged listings, e.g. home) */}
                {!pageHeader && filteredProducts.length > 0 && (
                  <label className="hidden md:flex shrink-0 items-center gap-2 text-sm text-[#57534e]">
                    Sort by
                    <span className="relative inline-flex items-center">
                      <select
                        value={sortKey}
                        onChange={(e) =>
                          setSortKey(
                            e.target.value as "featured" | "price_asc" | "price_desc" | "newest"
                          )
                        }
                        aria-label="Sort results"
                        className="appearance-none rounded-xl border-0 bg-[#F3EAD4] py-2.5 pl-3 pr-8 text-sm font-medium text-[#0E2A20] outline-none focus:ring-2 focus:ring-[#fdba74]/60 cursor-pointer"
                      >
                        <option value="featured">Featured</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                        <option value="newest">Newest Arrivals</option>
                      </select>
                      <ChevronDown
                        size={16}
                        aria-hidden="true"
                        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#948E71]"
                      />
                    </span>
                  </label>
                )}
                {/* Mobile sort */}
                {filteredProducts.length > 0 && (
                  <label className="md:hidden flex shrink-0 items-center rounded-full glass-light pl-2 pr-1.5">
                    <span className="text-xs font-medium text-[#57534e]">Sort</span>
                    <span className="relative inline-flex items-center">
                      <select
                        value={sortKey}
                        onChange={(e) =>
                          setSortKey(
                            e.target.value as "featured" | "price_asc" | "price_desc" | "newest"
                          )
                        }
                        aria-label="Sort results"
                        className="rounded-full border-0 bg-transparent py-1.5 pr-5 pl-2 text-xs font-medium text-[#0E2A20] appearance-none outline-none cursor-pointer"
                      >
                        <option value="featured">Featured</option>
                        <option value="price_asc">Low → High</option>
                        <option value="price_desc">High → Low</option>
                        <option value="newest">Newest</option>
                      </select>
                      <ChevronDown
                        size={14}
                        aria-hidden="true"
                        className="pointer-events-none absolute right-0.5 top-1/2 -translate-y-1/2 text-[#948E71]"
                      />
                    </span>
                  </label>
                )}
                {/* Mobile filter toggle */}
                <button
                  onClick={openDrawer}
                  className="lg:hidden inline-flex items-center gap-1 px-3 py-2 rounded-full glass-light text-xs font-medium text-[#0E2A20] hover:text-[#f59e0b] transition-all cursor-pointer"
                >
                  Categories and Brands
                  <ChevronDown size={14} aria-hidden="true" className="text-[#0E2A20]" />
                </button>
                {hasFilters && (
                  <button
                    onClick={clearFilters}
                    className="px-3 py-2 rounded-full bg-[#fff1f2] text-xs font-medium text-[#be123c] hover:bg-[#ffe4e6] transition-all cursor-pointer flex items-center gap-1"
                  >
                    <X size={14} aria-hidden="true" /> Clear
                  </button>
                )}
              </div>
            </div>

            {/* Price filter */}
            <div className="mb-2 md:mb-8 flex flex-wrap items-center gap-2 sm:gap-3 rounded-xl bg-linear-to-r from-[#0E2A20] to-[#2a5a44] p-2 sm:p-4 shadow-lg shadow-green-900/10">
              <span className="text-xs sm:text-sm font-bold text-[#fdba74]">
                Price (₹)
              </span>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <input
                  type="number"
                  min="0"
                  placeholder="From"
                  value={priceMin}
                  onChange={(e) => setPriceMin(e.target.value)}
                  aria-label="Min price"
                  className="w-20 sm:w-28 rounded-xl border border-white/25 bg-white/95 px-1.5 py-1 sm:px-3 sm:py-2 text-xs sm:text-sm text-[#0E2A20] placeholder:text-[#78716c] focus:ring-2 focus:ring-[#fdba74] focus:outline-none"
                />
                <span className="text-[#F3E3C5]">–</span>
                <input
                  type="number"
                  min="0"
                  placeholder="To"
                  value={priceMax}
                  onChange={(e) => setPriceMax(e.target.value)}
                  aria-label="Max price"
                  className="w-20 sm:w-28 rounded-xl border border-white/25 bg-white/95 px-1.5 py-1 sm:px-3 sm:py-2 text-xs sm:text-sm text-[#0E2A20] placeholder:text-[#85816c] focus:ring-2 focus:ring-[#fdba74] focus:outline-none"
                />
              </div>
              {(priceMin || priceMax) && (
                <button
                  onClick={() => {
                    setPriceMin("");
                    setPriceMax("");
                  }}
                  className="ml-auto rounded-full px-2 py-1 sm:px-3 sm:py-1.5 text-xs sm:text-sm font-medium text-[#fdba74] hover:bg-white/10 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Active filter chips */}
            {(activeCategoryName || activeBrandNames.length > 0) && (
              <div className="mb-3 md:mb-6 flex flex-wrap gap-2">
                {activeCategoryName && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0E2A20] px-3 py-1 text-xs font-medium text-[#F3E3C5]">
                    {activeCategoryName}
                    <button
                      onClick={() => setSelectedCategory(null)}
                      aria-label={`Remove ${activeCategoryName} filter`}
                      className="hover:text-[#fdba74] cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                )}
                {activeBrandNames.map((name) => (
                  <span
                    key={name}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2a5a44] px-3 py-1 text-xs font-medium text-[#F2E2C4]"
                  >
                    {name}
                    <button
                      onClick={() =>
                        setSelectedBrands((prev) =>
                          prev.filter(
                            (id) =>
                              brands.find((b) => b._id === id)?.name !== name
                          )
                        )
                      }
                      aria-label={`Remove ${name} filter`}
                      className="hover:text-[#fdba74] cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Product Grid */}
{loading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 lg:gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-[#0E2A20]/10 bg-linear-to-b from-[#EAF4ED] to-[#E0EEE5] p-3 sm:p-4"
                  >
                    <div className="aspect-square w-full rounded-xl bg-[#DCEBE1] animate-pulse" />
                    <div className="mt-4 space-y-2">
                      <div className="h-4 w-full rounded bg-[#0E2A20]/10 animate-pulse" />
                      <div className="h-4 w-2/3 rounded bg-[#0E2A20]/10 animate-pulse" />
                      <div className="h-6 w-1/3 rounded bg-[#f59e0b]/25 animate-pulse" />
                    </div>
                    <div className="mt-4 h-10 rounded-xl bg-[#e6be68]/40 animate-pulse" />
                  </div>
                ))}
              </div>
            ) : paginatedProducts.length > 0 ? (
              <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 lg:gap-6">
                  {paginatedProducts.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-12 flex flex-col items-center gap-2">
                    <p className="text-[#57534e] text-sm">
                      Page {safePage} of {totalPages}
                    </p>
                    <div className="flex flex-wrap justify-center items-center gap-2">
                      <button
                        onClick={() => handlePageChange(safePage - 1)}
                        disabled={safePage === 1}
                        aria-label="Previous page"
                        className="p-2 rounded-xl glass-light text-[#0E2A20] hover:bg-[#0E2A20] hover:text-[#F3E3C5] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed min-w-9 min-h-9 inline-flex items-center justify-center"
                      >
                        <ChevronLeft size={18} aria-hidden="true" />
                      </button>
                      {(() => {
                        const visible = Array.from(
                          { length: totalPages },
                          (_, i) => i + 1
                        ).filter(
                          (p) =>
                            p === 1 ||
                            p === totalPages ||
                            Math.abs(p - safePage) <= 1
                        );
                        const items: (number | "...")[] = [];
                        for (let i = 0; i < visible.length; i++) {
                          if (i > 0 && visible[i] - visible[i - 1] > 1) {
                            items.push("...");
                          }
                          items.push(visible[i]);
                        }
                        return items.map((item, idx) =>
                          item === "..." ? (
                            <span
                              key={`ellipsis-${idx}`}
                              aria-hidden="true"
                              className="px-2 text-[#78716c]"
                            >
                              ...
                            </span>
                          ) : (
                            <button
                              key={item}
                              onClick={() => handlePageChange(item)}
                              aria-current={safePage === item ? "page" : undefined}
                              aria-label={`Go to page ${item}`}
                              className={`px-3 py-1.5 rounded-xl cursor-pointer font-medium transition-all duration-300 text-sm ${
                                safePage === item
                                  ? "bg-linear-to-r from-[#fdba74] to-[#f59e0b] text-[#0E2A20] shadow-lg"
                                  : "glass-light hover:bg-green-50 text-[#1c332a]"
                              }`}
                            >
                              {item}
                            </button>
                          )
                        );
                      })()}
                      <button
                        onClick={() => handlePageChange(safePage + 1)}
                        disabled={safePage === totalPages}
                        aria-label="Next page"
                        className="p-2 rounded-xl glass-light text-[#0E2A20] hover:bg-[#0E2A20] hover:text-[#F3E3C5] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed min-w-9 min-h-9 inline-flex items-center justify-center"
                      >
                        <ChevronRight size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full glass-light mb-6">
                  <Package size={32} className="text-[#a8a29e]" aria-hidden="true" />
                </div>
                <h3 className="text-2xl font-semibold text-[#0E2A20] mb-2">
                  No products found
                </h3>
                <p className="text-[#57534e]">
                  Try adjusting your search or filter criteria
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filters drawer - rendered at section root so the fixed header never overlaps it */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div
            className="absolute inset-0 bg-[#0A1F16]/40"
            onClick={cancelDrawer}
          />
          <div className="absolute left-0 top-0 h-full w-[92vw] max-w-xl overflow-y-auto bg-[#F3EAD4] shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#0E2A20]/10 bg-[#EEDFC0] px-5 py-4">
              <h3 className="text-lg font-bold text-[#0E2A20]">Filters</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={cancelDrawer}
                  className="rounded-full px-4 py-2 text-sm font-medium text-[#57534e] hover:bg-green-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={applyFilters}
                  className="rounded-full bg-[#0E2A20] px-4 py-2 text-sm font-semibold text-[#F3E3C5] hover:bg-[#2a5a44] cursor-pointer"
                >
                  Apply
                </button>
              </div>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-2 gap-4">
                {/* Categories */}
                <section>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#948E71]">
                    Categories
                  </h4>
                  <div className="max-h-80 overflow-y-auto hide-scrollbar">
                    {renderCategoryTree(pendingCategory, setPendingCategory)}
                  </div>
                </section>

                {/* Brands */}
                <section>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#948E71]">
                    Brands
                  </h4>
                  <div className="brand-scrollbar max-h-80 space-y-1 overflow-y-auto pr-1">
                    {brands.map((b) => (
                      <label
                        key={b._id}
                        className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-[#57534e] hover:bg-green-50"
                      >
                        <input
                          type="checkbox"
                          checked={pendingBrands.includes(b._id)}
                          onChange={() => togglePendingBrand(b._id)}
                          className="size-4 accent-[#0E2A20] cursor-pointer"
                        />
                        <span
                          className={
                            pendingBrands.includes(b._id)
                              ? "font-semibold text-[#0E2A20]"
                              : ""
                          }
                        >
                          {b.name}
                        </span>
                      </label>
                    ))}
                    {brands.length === 0 && (
                      <p className="text-sm text-[#78716c]">
                        No brands yet
                      </p>
                    )}
                  </div>
                </section>
              </div>
              {hasPendingFilters && (
                <button
                  onClick={clearPendingFilters}
                  className="mt-4 text-sm font-medium text-[#be123c] hover:underline cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

