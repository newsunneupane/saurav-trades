"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, ChevronLeft, ChevronRight, ChevronDown, Package, X } from "lucide-react";
import ProductCard from "./product-card";
import type { BrandDTO, CategoryDTO, ProductDTO } from "@/lib/types";

const ITEMS_PER_PAGE = 12;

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

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const bySlugCat = useMemo(
    () => new Map(categories.map((c) => [c.slug, c._id])),
    [categories]
  );
  const bySlugBrand = useMemo(
    () => new Map(brands.map((b) => [b.slug, b._id])),
    [brands]
  );

  const hasExpandedToAllRef = useRef(false);
  const didInitialSyncRef = useRef(false);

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

  // Category/search pages may preload a scoped subset for performance. If the
  // user clears that scope, fetch the full catalog so filtering stays correct.
  useEffect(() => {
    if (!didInitialSyncRef.current || !hasInitial || hasExpandedToAllRef.current) return;
    const wasScoped = Boolean(initialCategorySlug || initialSearchQuery);
    if (!wasScoped) return;
    if (selectedCategory === null && !searchQuery) {
      hasExpandedToAllRef.current = true;
      loadData();
    }
  }, [hasInitial, initialCategorySlug, initialSearchQuery, selectedCategory, searchQuery, loadData]);

  // Sync filter state from the URL (source of truth) or the initial props.
  useEffect(() => {
    const q = searchParams.get("q") ?? "";
    const catSlug = searchParams.get("cat");
    const brandSlugs = (searchParams.get("brands") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const min = searchParams.get("min") ?? "";
    const max = searchParams.get("max") ?? "";
    const sort = (searchParams.get("sort") as typeof sortKey) || "featured";
    const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);

    setSearchQuery(q);
    setSelectedCategory(
      catSlug
        ? bySlugCat.get(catSlug) ?? null
        : initialCategorySlug
        ? bySlugCat.get(initialCategorySlug) ?? null
        : null
    );
    setSelectedBrands(
      brandSlugs.length
        ? brandSlugs
            .map((s) => bySlugBrand.get(s))
            .filter((id): id is string => Boolean(id))
        : initialBrandSlugs
        ? initialBrandSlugs
            .map((s) => bySlugBrand.get(s))
            .filter((id): id is string => Boolean(id))
        : []
    );
    setPriceMin(min || initialPriceMin || "");
    setPriceMax(max || initialPriceMax || "");
    setSortKey(sort);
    setCurrentPage(page);

    if (catSlug) {
      const cat = categories.find((c) => c.slug === catSlug);
      if (cat) {
        const ancestors: string[] = [cat._id];
        const byId = new Map(categories.map((c) => [c._id, c]));
        let cursor = cat.parentId;
        while (cursor) {
          ancestors.push(cursor);
          cursor = byId.get(cursor)?.parentId ?? null;
        }
        setExpandedCats((prev) => new Set([...prev, ...ancestors]));
      }
    }
    didInitialSyncRef.current = true;
  }, [
    searchParams,
    categories,
    brands,
    bySlugCat,
    bySlugBrand,
    initialCategorySlug,
    initialBrandSlugs,
    initialPriceMin,
    initialPriceMax,
  ]);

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

  // Keep the URL in sync with the active filters (shareable / bookmarkable).
  const buildQs = useCallback(() => {
    const p = new URLSearchParams();
    if (searchQuery) p.set("q", searchQuery);
    if (selectedCategory) {
      const c = categories.find((c) => c._id === selectedCategory);
      if (c) p.set("cat", c.slug);
    }
    if (selectedBrands.length) {
      const slugs = selectedBrands
        .map((id) => brands.find((b) => b._id === id)?.slug)
        .filter((s): s is string => Boolean(s));
      if (slugs.length) p.set("brands", slugs.join(","));
    }
    if (priceMin) p.set("min", priceMin);
    if (priceMax) p.set("max", priceMax);
    if (sortKey !== "featured") p.set("sort", sortKey);
    if (currentPage > 1) p.set("page", String(currentPage));
    return p.toString();
  }, [searchQuery, selectedCategory, selectedBrands, priceMin, priceMax, sortKey, currentPage, categories, brands]);

  const urlEquals = useCallback(
    (qs: string) => {
      const a = new URLSearchParams(qs);
      const keys = new Set([...a.keys(), ...searchParams.keys()]);
      for (const k of keys) {
        if ((a.get(k) ?? "") !== (searchParams.get(k) ?? "")) return false;
      }
      return true;
    },
    [searchParams]
  );

  useEffect(() => {
    const qs = buildQs();
    if (!urlEquals(qs)) {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }
  }, [buildQs, urlEquals, router, pathname]);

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
              className="p-1 text-[var(--ocean-text-muted)] hover:text-[var(--ocean-text)] cursor-pointer"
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
                ? "bg-[var(--ocean-panel)] text-[var(--ocean-on-panel)] font-semibold"
                : "text-[var(--ocean-text-secondary)] hover:bg-green-50 hover:text-[var(--ocean-text)]"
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
        <h3 className="text-sm font-bold text-[var(--ocean-text)] uppercase tracking-wide mb-3 px-2">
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
              ? "bg-[var(--ocean-panel)] text-[var(--ocean-on-panel)] font-semibold"
              : "text-[var(--ocean-text-secondary)] hover:bg-green-50"
          }`}
        >
          All Categories
        </button>
        {renderCategoryTree(selectedCategory, (id) => setSelectedCategory(id))}
      </div>

      {/* Brands */}
      <div className="border-t border-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] pt-5">
        <h3 className="text-sm font-bold text-[var(--ocean-text)] uppercase tracking-wide mb-3 px-2">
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
                  ? "bg-[var(--ocean-panel)] text-[var(--ocean-on-panel)] font-semibold"
                  : "text-[var(--ocean-text-secondary)] hover:bg-green-50"
              }`}
            >
              <span>{b.name}</span>
              {typeof b.productCount === "number" && (
                <span className="text-xs text-[var(--ocean-text-muted)]">{b.productCount}</span>
              )}
            </button>
          ))}
          {brands.length === 0 && (
            <p className="text-sm text-[var(--ocean-text-muted)] px-2">No brands yet</p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <section
      id="products"
      className="py-16 relative overflow-hidden bg-linear-to-b from-[var(--ocean-surface-light)] to-[var(--ocean-surface-light)]"
    >
      <div className="ocean-blob ocean-blob-1" />
      <div className="ocean-blob ocean-blob-2" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
        <div className="flex gap-6">
          {/* Sidebar - Desktop */}
          {!compact && (
            <aside className="hidden lg:block w-64 shrink-0">
              <div className="sticky top-24 rounded-2xl p-5 bg-[var(--ocean-surface-light)] ring-1 ring-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] shadow-sm">{sidebarContent}</div>
            </aside>
          )}

          {/* Main */}
          <div className="flex-1 min-w-0">
            {/* Results header + sort */}
            {pageHeader && (
              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-[var(--ocean-text)]">{title}</h1>
                  {subtitle && <p className="mt-1 text-sm text-[var(--ocean-text-secondary)]">{subtitle}</p>}
                </div>
                {filteredProducts.length > 0 && (
                  <label className="hidden md:flex shrink-0 items-center gap-2 text-sm text-[var(--ocean-text-secondary)]">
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
                        className="appearance-none rounded-xl border-0 bg-[var(--ocean-surface-light)] py-2.5 pl-3 pr-8 text-sm font-medium text-[var(--ocean-text)] outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--ocean-accent)_60%,transparent)] cursor-pointer"
                      >
                        <option value="featured">Featured</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                        <option value="newest">Newest Arrivals</option>
                      </select>
                      <ChevronDown
                        size={16}
                        aria-hidden="true"
                        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ocean-text-muted)]"
                      />
                    </span>
                  </label>
                )}
              </div>
            )}

            {/* Filters */}
            <div className="mb-2 md:mb-8 flex flex-col md:flex-row gap-2 md:gap-4 items-start">
              <div className="flex-1 w-full">
                <div className="flex items-stretch rounded-xl bg-[var(--ocean-surface-light)] ring-1 ring-[color-mix(in_srgb,var(--ocean-panel)_25%,transparent)] transition-shadow focus-within:ring-2 focus-within:ring-[var(--ocean-accent)]">
                  <div className="relative flex min-w-0 flex-1 items-center">
                    <Search
                      size={16}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 text-[var(--ocean-text-muted)]"
                    />
                    <input
                      ref={resultsSearchRef}
                      type="search"
                      placeholder="Search products..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      aria-label="Search products"
                      className="w-full appearance-none bg-transparent pl-9 pr-2.5 py-2 text-base text-[var(--ocean-text)] outline-none placeholder:text-[var(--ocean-text-muted)]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => resultsSearchRef.current?.focus()}
                    aria-label="Search products"
                    className="inline-flex shrink-0 items-center justify-center rounded-r-xl bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] px-4 sm:px-5 text-[var(--ocean-text)] transition-all hover:to-[var(--ocean-accent-dark)] active:scale-95 cursor-pointer"
                  >
                    <Search size={17} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                {/* Desktop sort (non-paged listings, e.g. home) */}
                {!pageHeader && filteredProducts.length > 0 && (
                  <label className="hidden md:flex shrink-0 items-center gap-2 text-sm text-[var(--ocean-text-secondary)]">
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
                        className="appearance-none rounded-xl border-0 bg-[var(--ocean-surface-light)] py-2.5 pl-3 pr-8 text-sm font-medium text-[var(--ocean-text)] outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--ocean-accent)_60%,transparent)] cursor-pointer"
                      >
                        <option value="featured">Featured</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                        <option value="newest">Newest Arrivals</option>
                      </select>
                      <ChevronDown
                        size={16}
                        aria-hidden="true"
                        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ocean-text-muted)]"
                      />
                    </span>
                  </label>
                )}
                {/* Mobile sort */}
                {filteredProducts.length > 0 && (
                  <label className="md:hidden flex shrink-0 items-center rounded-full glass-light pl-2 pr-1.5">
                    <span className="text-xs font-medium text-[var(--ocean-text-secondary)]">Sort</span>
                    <span className="relative inline-flex items-center">
                      <select
                        value={sortKey}
                        onChange={(e) =>
                          setSortKey(
                            e.target.value as "featured" | "price_asc" | "price_desc" | "newest"
                          )
                        }
                        aria-label="Sort results"
                        className="rounded-full border-0 bg-transparent py-1.5 pr-5 pl-2 text-xs font-medium text-[var(--ocean-text)] appearance-none outline-none cursor-pointer"
                      >
                        <option value="featured">Featured</option>
                        <option value="price_asc">Low → High</option>
                        <option value="price_desc">High → Low</option>
                        <option value="newest">Newest</option>
                      </select>
                      <ChevronDown
                        size={14}
                        aria-hidden="true"
                        className="pointer-events-none absolute right-0.5 top-1/2 -translate-y-1/2 text-[var(--ocean-text-muted)]"
                      />
                    </span>
                  </label>
                )}
                {/* Mobile filter toggle */}
                <button
                  onClick={openDrawer}
                  className="lg:hidden inline-flex min-h-11 items-center gap-1 px-3 py-2 rounded-full glass-light text-xs font-medium text-[var(--ocean-text)] hover:text-[var(--ocean-accent-dark)] transition-all cursor-pointer"
                >
                  Categories and Brands
                  <ChevronDown size={14} aria-hidden="true" className="text-[var(--ocean-text)]" />
                </button>
                {hasFilters && (
                  <button
                    onClick={clearFilters}
                    className="inline-flex min-h-11 items-center gap-1 px-3 py-2 rounded-full bg-[var(--ocean-danger)] text-xs font-medium text-[var(--ocean-danger)] hover:bg-[var(--ocean-surface-light)] transition-all cursor-pointer"
                  >
                    <X size={14} aria-hidden="true" /> Clear
                  </button>
                )}
              </div>
            </div>

            {/* Price filter */}
            <div className="mb-2 md:mb-8 flex flex-wrap items-center gap-2 sm:gap-3 rounded-xl bg-linear-to-r from-[var(--ocean-panel)] to-[var(--ocean-secondary)] p-2 sm:p-4 shadow-lg shadow-green-900/10">
              <span className="text-xs sm:text-sm font-bold text-[var(--ocean-accent)]">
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
                  className="w-20 sm:w-28 rounded-xl border border-white/25 bg-[color-mix(in_srgb,var(--ocean-surface-light)_95%,transparent)] px-1.5 py-1 sm:px-3 sm:py-2 text-xs sm:text-sm text-[var(--ocean-text)] placeholder:text-[var(--ocean-text-muted)] focus:ring-2 focus:ring-[var(--ocean-accent)] focus:outline-none"
                />
                <span className="text-[var(--ocean-on-panel)]">–</span>
                <input
                  type="number"
                  min="0"
                  placeholder="To"
                  value={priceMax}
                  onChange={(e) => setPriceMax(e.target.value)}
                  aria-label="Max price"
                  className="w-20 sm:w-28 rounded-xl border border-white/25 bg-[color-mix(in_srgb,var(--ocean-surface-light)_95%,transparent)] px-1.5 py-1 sm:px-3 sm:py-2 text-xs sm:text-sm text-[var(--ocean-text)] placeholder:text-[var(--ocean-text-muted)] focus:ring-2 focus:ring-[var(--ocean-accent)] focus:outline-none"
                />
              </div>
              {(priceMin || priceMax) && (
                <button
                  onClick={() => {
                    setPriceMin("");
                    setPriceMax("");
                  }}
                  className="ml-auto rounded-full px-2 py-1 sm:px-3 sm:py-1.5 text-xs sm:text-sm font-medium text-[var(--ocean-accent)] hover:bg-[color-mix(in_srgb,var(--ocean-surface-light)_10%,transparent)] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Active filter chips */}
            {(activeCategoryName || activeBrandNames.length > 0) && (
              <div className="mb-3 md:mb-6 flex flex-wrap gap-2">
                {activeCategoryName && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ocean-panel)] px-3 py-1 text-xs font-medium text-[var(--ocean-on-panel)]">
                    {activeCategoryName}
                    <button
                      onClick={() => setSelectedCategory(null)}
                      aria-label={`Remove ${activeCategoryName} filter`}
                      className="hover:text-[var(--ocean-accent)] cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                )}
                {activeBrandNames.map((name) => (
                  <span
                    key={name}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ocean-secondary)] px-3 py-1 text-xs font-medium text-[var(--ocean-on-panel)]"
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
                      className="hover:text-[var(--ocean-accent)] cursor-pointer"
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
                    className="rounded-2xl border border-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] bg-linear-to-b from-[var(--ocean-surface-light)] to-[var(--ocean-surface)] p-3 sm:p-4"
                  >
                    <div className="aspect-square w-full rounded-xl bg-[var(--ocean-surface-light)] animate-pulse" />
                    <div className="mt-4 space-y-2">
                      <div className="h-4 w-full rounded bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] animate-pulse" />
                      <div className="h-4 w-2/3 rounded bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] animate-pulse" />
                      <div className="h-6 w-1/3 rounded bg-[color-mix(in_srgb,var(--ocean-accent-dark)_25%,transparent)] animate-pulse" />
                    </div>
                    <div className="mt-4 h-10 rounded-xl bg-[color-mix(in_srgb,var(--ocean-accent)_40%,transparent)] animate-pulse" />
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
                    <p className="text-[var(--ocean-text-secondary)] text-sm">
                      Page {safePage} of {totalPages}
                    </p>
                    <div className="flex flex-wrap justify-center items-center gap-2">
                      <button
                        onClick={() => handlePageChange(safePage - 1)}
                        disabled={safePage === 1}
                        aria-label="Previous page"
                        className="p-2 rounded-xl glass-light text-[var(--ocean-text)] hover:bg-[var(--ocean-panel)] hover:text-[var(--ocean-on-panel)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed min-w-11 min-h-11 inline-flex items-center justify-center"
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
                              className="px-2 text-[var(--ocean-text-muted)]"
                            >
                              ...
                            </span>
                          ) : (
                            <button
                              key={item}
                              onClick={() => handlePageChange(item)}
                              aria-current={safePage === item ? "page" : undefined}
                              aria-label={`Go to page ${item}`}
                              className={`inline-flex min-h-11 min-w-11 items-center justify-center px-3 py-1.5 rounded-xl cursor-pointer font-medium transition-all duration-300 text-sm ${
                                safePage === item
                                  ? "bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] text-[var(--ocean-text)] shadow-lg"
                                  : "glass-light hover:bg-green-50 text-[var(--ocean-text)]"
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
                        className="p-2 rounded-xl glass-light text-[var(--ocean-text)] hover:bg-[var(--ocean-panel)] hover:text-[var(--ocean-on-panel)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed min-w-11 min-h-11 inline-flex items-center justify-center"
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
                  <Package size={32} className="text-[var(--ocean-text-muted)]" aria-hidden="true" />
                </div>
                <h3 className="text-2xl font-semibold text-[var(--ocean-text)] mb-2">
                  No products found
                </h3>
                <p className="text-[var(--ocean-text-secondary)]">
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
            className="absolute inset-0 bg-[color-mix(in_srgb,var(--ocean-panel-deep)_40%,transparent)]"
            onClick={cancelDrawer}
          />
          <div className="absolute left-0 top-0 h-full w-[92vw] max-w-xl overflow-y-auto bg-[var(--ocean-surface-light)] shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] bg-[var(--ocean-surface)] px-5 py-4">
              <h3 className="text-lg font-bold text-[var(--ocean-text)]">Filters</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={cancelDrawer}
                  className="rounded-full px-4 py-2 text-sm font-medium text-[var(--ocean-text-secondary)] hover:bg-green-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={applyFilters}
                  className="rounded-full bg-[var(--ocean-panel)] px-4 py-2 text-sm font-semibold text-[var(--ocean-on-panel)] hover:bg-[var(--ocean-secondary)] cursor-pointer"
                >
                  Apply
                </button>
              </div>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-2 gap-4">
                {/* Categories */}
                <section>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--ocean-text-muted)]">
                    Categories
                  </h4>
                  <div className="max-h-80 overflow-y-auto hide-scrollbar">
                    {renderCategoryTree(pendingCategory, setPendingCategory)}
                  </div>
                </section>

                {/* Brands */}
                <section>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--ocean-text-muted)]">
                    Brands
                  </h4>
                  <div className="brand-scrollbar max-h-80 space-y-1 overflow-y-auto pr-1">
                    {brands.map((b) => (
                      <label
                        key={b._id}
                        className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-[var(--ocean-text-secondary)] hover:bg-green-50"
                      >
                        <input
                          type="checkbox"
                          checked={pendingBrands.includes(b._id)}
                          onChange={() => togglePendingBrand(b._id)}
                          className="size-4 accent-[var(--ocean-accent)] cursor-pointer"
                        />
                        <span
                          className={
                            pendingBrands.includes(b._id)
                              ? "font-semibold text-[var(--ocean-text)]"
                              : ""
                          }
                        >
                          {b.name}
                        </span>
                      </label>
                    ))}
                    {brands.length === 0 && (
                      <p className="text-sm text-[var(--ocean-text-muted)]">
                        No brands yet
                      </p>
                    )}
                  </div>
                </section>
              </div>
              {hasPendingFilters && (
                <button
                  onClick={clearPendingFilters}
                  className="mt-4 text-sm font-medium text-[var(--ocean-danger)] hover:underline cursor-pointer"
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

