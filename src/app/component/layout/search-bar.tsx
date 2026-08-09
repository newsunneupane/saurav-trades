"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { IconSearch, IconChevronDown } from "@tabler/icons-react";
import type { CategoryDTO } from "@/lib/types";

const MIN_QUERY_LENGTH = 2;

interface SuggestionProduct {
  name: string;
  slug: string;
  image: string;
  price: number;
}

interface SuggestionData {
  query: string;
  products: SuggestionProduct[];
  categories: { name: string; slug: string }[];
}

type Item = {
  key: string;
  kind: "product" | "category" | "all";
  name: string;
  categorySlug?: string;
};

interface Props {
  categories: CategoryDTO[];
  autoFocus?: boolean;
  placeholder?: string;
  className?: string;
  onNavigate?: () => void;
}

function Highlighted({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLowerCase();
  const idx = text.toLowerCase().indexOf(q);
  if (q.length === 0 || idx < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <span className="text-[#0E2A20]">{text.slice(idx, idx + q.length)}</span>
      <strong className="font-bold text-[#0E2A20]">{text.slice(idx + q.length)}</strong>
    </>
  );
}

export default function SearchBar({
  categories,
  autoFocus = false,
  placeholder = "Search products...",
  className = "",
  onNavigate,
}: Props) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const [query, setQuery] = useState("");
  const [scopeId, setScopeId] = useState("");
  const [scopeOpen, setScopeOpen] = useState(false);
  const [data, setData] = useState<SuggestionData | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const topCategories = useMemo(
    () =>
      categories
        .filter((c) => !c.parentId)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const activeScope = scopeId
    ? categories.find((c) => c._id === scopeId) ?? null
    : null;
  const activeScopeSlug = activeScope?.slug ?? "";

  const items = useMemo<Item[]>(() => {
    if (!data || !open) return [];
    const q = data.query.trim();
    const rows: Item[] = [];
    data.products.forEach((p) =>
      rows.push({ key: `p-${p.slug}`, kind: "product", name: p.name })
    );
    data.categories.forEach((c) =>
      rows.push({ key: `c-${c.slug}`, kind: "category", name: c.name, categorySlug: c.slug })
    );
    if (q) {
      rows.push({ key: "all", kind: "all", name: q, categorySlug: activeScopeSlug || undefined });
    }
    return rows;
  }, [data, open, activeScopeSlug]);

  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setScopeOpen(false);
        close();
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (controllerRef.current) controllerRef.current.abort();
    controllerRef.current = null;

    timerRef.current = setTimeout(async () => {
      const q = query.trim();
      if (q.length < MIN_QUERY_LENGTH) {
        setData(null);
        setOpen(false);
        setActive(-1);
        return;
      }
      const controller = new AbortController();
      controllerRef.current = controller;
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const next = (await res.json()) as SuggestionData;
        setData(next);
        setOpen(true);
        setActive(0);
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          setData(null);
          setOpen(false);
          setActive(-1);
        }
      }
    }, 200);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      controllerRef.current?.abort();
    };
  }, [query]);

  const go = (q: string, categorySlug?: string) => {
    close();
    onNavigate?.();
    const params = new URLSearchParams();
    params.set("q", q);
    if (categorySlug) params.set("cat", categorySlug);
    router.push(`/search?${params.toString()}`);
  };

  const selectItem = (item: Item) => {
    const q = item.kind === "all" ? item.name : data?.query.trim() || query.trim();
    if (!q) return;
    go(q, item.categorySlug);
  };

  const submit = () => {
    const q = query.trim();
    if (!q) return;
    go(q, activeScopeSlug || undefined);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setScopeOpen(false);
      close();
      return;
    }
    if (!open || items.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((prev) => (prev + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((prev) => (prev <= 0 ? items.length - 1 : prev - 1));
    } else if (e.key === "Enter") {
      if (active >= 0 && items[active]) {
        e.preventDefault();
        selectItem(items[active]);
      }
    }
  };

  const rootClasses = `relative flex items-stretch rounded-xl bg-white ring-1 ring-[#0E2A20]/25 focus-within:ring-2 focus-within:ring-[#f59e0b] transition-shadow ${className}`;

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-[#0A1F16]/25"
          aria-hidden="true"
          onClick={close}
        />
      )}

      <div ref={rootRef} className={rootClasses}>
        {/* Category scope dropdown */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setScopeOpen((prev) => !prev)}
            aria-haspopup="listbox"
            aria-expanded={scopeOpen}
            aria-label={activeScope ? `Search in ${activeScope.name}` : "Search all categories"}
            className="flex h-full items-center gap-1.5 rounded-l-xl border-r border-[#0E2A20]/15 bg-[#F3EAD4] px-2.5 sm:px-3 text-xs sm:text-sm font-medium text-[#0E2A20] hover:bg-[#EAD9B5] transition-colors cursor-pointer"
          >
            <span className="max-w-24 sm:max-w-32 truncate">
              {activeScope ? activeScope.name : "All"}
            </span>
            <IconChevronDown
              size={13}
              aria-hidden="true"
              className={`shrink-0 transition-transform duration-200 ${scopeOpen ? "rotate-180" : ""}`}
            />
          </button>

          {scopeOpen && (
            <div
              role="listbox"
              aria-label="Search category"
              className="absolute left-0 top-full z-40 mt-1 w-56 max-h-80 overflow-y-auto overflow-x-hidden rounded-lg bg-white py-1 shadow-2xl ring-1 ring-[#0E2A20]/10"
            >
              <button
                type="button"
                role="option"
                aria-selected={scopeId === ""}
                onClick={() => {
                  setScopeId("");
                  setScopeOpen(false);
                }}
                className={`block w-full px-3 py-2 text-left text-sm cursor-pointer hover:bg-[#F3EAD4] ${
                  scopeId === "" ? "font-semibold text-[#0E2A20]" : "text-[#57534e]"
                }`}
              >
                All
              </button>
              {topCategories.map((c) => (
                <button
                  key={c._id}
                  type="button"
                  role="option"
                  aria-selected={scopeId === c._id}
                  onClick={() => {
                    setScopeId(c._id);
                    setScopeOpen(false);
                  }}
                  className={`block w-full px-3 py-2 text-left text-sm transition-colors hover:bg-[#F3EAD4] cursor-pointer ${
                    scopeId === c._id
                      ? "font-semibold text-[#0E2A20]"
                      : "text-[#57534e]"
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Search field */}
        <form
          role="search"
          className="flex min-w-0 flex-1 items-stretch"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div className="relative flex min-w-0 flex-1 items-center">
            <IconSearch
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 text-[#948E71]"
            />
            <input
              type="search"
              value={query}
              autoFocus={autoFocus}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(-1);
              }}
              onKeyDown={onKeyDown}
              onFocus={() => {
                if (data && data.query.trim().length >= MIN_QUERY_LENGTH) setOpen(true);
              }}
              placeholder={placeholder}
              aria-label="Search products"
              role="combobox"
              aria-autocomplete="list"
              aria-controls="search-suggestions"
              aria-expanded={open}
              aria-activedescendant={open && active >= 0 ? items[active]?.key : undefined}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="w-full appearance-none bg-transparent pl-9 pr-2 py-2.5 text-sm text-[#0E2A20] outline-none placeholder:text-[#948E71]"
            />
          </div>
          <button
            type="submit"
            aria-label="Search"
            className="inline-flex shrink-0 items-center justify-center rounded-r-xl bg-linear-to-r from-[#fdba74] to-[#f59e0b] px-3.5 sm:px-5 text-[#0E2A20] transition-colors hover:to-[#d97706] active:scale-95 cursor-pointer"
          >
            <IconSearch size={18} aria-hidden="true" />
          </button>
        </form>

        {/* Suggestions panel */}
        {open && items.length > 0 && (
          <div
            id="search-suggestions"
            role="listbox"
            className="absolute left-0 right-0 top-full z-40 mt-1 overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-[#0E2A20]/10"
          >
            {items.map((item, i) => (
              <button
                key={item.key}
                id={item.key}
                type="button"
                role="option"
                aria-selected={active === i}
                onMouseEnter={() => setActive(i)}
                onClick={() => selectItem(item)}
                className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                  active === i ? "bg-[#F3EAD4]" : "bg-white"
                }`}
              >
                {item.kind === "category" ? (
                  <>
                    <IconSearch size={15} className="shrink-0 text-[#b45309]" aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate text-[#57534e]">
                      {data && (
                        <span className="font-semibold text-[#0E2A20]">
                          {data.query.trim()}
                        </span>
                      )}{" "}
                      <span className="text-[#948E71]">in</span>{" "}
                      <strong className="font-bold text-[#b45309]">{item.name}</strong>
                    </span>
                  </>
                ) : (
                  <>
                    <IconSearch
                      size={15}
                      className={`shrink-0 ${item.kind === "all" ? "text-[#0E2A20]" : "text-[#948E71]"}`}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1 truncate">
                      <Highlighted text={item.name} query={item.kind === "all" ? query : data?.query || ""} />
                    </span>
                  </>
                )}
                {item.kind === "all" && (
                  <span className="shrink-0 text-xs text-[#b45309]">all results</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}