"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconMenu2, IconX, IconShoppingCartFilled, IconChevronDown, IconUser, IconCompass, IconLogout } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useCart } from "../cartContext";
import { buildCategoryTree, type CategoryNode } from "@/lib/utils";
import type { CategoryDTO } from "@/lib/types";
import type { SessionUser } from "@/lib/auth";
import SearchBar from "./search-bar";
import Avatar from "./avatar";
import { useBodyScrollLock, useFocusTrap } from "./use-focus-trap";

const ExploreOverlay = dynamic(() => import("../explore-overlay"), { ssr: false });

const navLinks = [
  { label: "Products", href: "/products" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

interface Props {
  categories: CategoryDTO[];
}

export default function Header({ categories }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileSearchHidden, setMobileSearchHidden] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CategoryNode | null>(null);
  const [categoryHistory, setCategoryHistory] = useState<CategoryNode[]>([]);
  const [mobileCatActive, setMobileCatActive] = useState<CategoryNode | null>(null);
  const [mobileCatHistory, setMobileCatHistory] = useState<CategoryNode[]>([]);
  const { cartCount } = useCart();
  const pathname = usePathname();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const mobileButtonRef = useRef<HTMLButtonElement>(null);
  const explorePanelRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const [lastPathname, setLastPathname] = useState(pathname);

  // Close overlays after navigating (including browser back/forward). Adjusting
  // state during render is the recommended alternative to a setState effect.
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMobileMenuOpen(false);
    setExploreOpen(false);
  }

  useEffect(() => {
    if (!mobileMenuOpen) return;
    if (mobileMenuRef.current) mobileMenuRef.current.scrollTop = 0;
  }, [mobileMenuOpen]);

  useEffect(() => {
    let raf = 0;
    let lastY = window.scrollY;

    const update = () => {
      raf = 0;
      if (mobileMenuOpen) return;
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;

      setScrolled(y > 10);

      // Hysteresis prevents flicker around the threshold on mobile.
      if (y < 32) {
        setMobileSearchHidden(false);
      } else if (delta > 6 && y > 64) {
        setMobileSearchHidden(true);
      } else if (delta < -6) {
        setMobileSearchHidden(false);
      }
    };

    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [mobileMenuOpen]);

  // Safety net for resizing up to desktop while the menu is open.
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileMenuOpen(false);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useBodyScrollLock(mobileMenuOpen || exploreOpen);
  useFocusTrap(mobileMenuOpen, mobileMenuRef);
  useFocusTrap(exploreOpen, explorePanelRef);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setUser(d.user ?? null);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCategoriesOpen(false);
        setActiveCategory(null);
        setCategoryHistory([]);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCategoriesOpen(false);
        setActiveCategory(null);
        setCategoryHistory([]);
        setAccountOpen(false);
        setExploreOpen(false);
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          mobileButtonRef.current?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const closeExplore = () => {
    setExploreOpen(false);
    setMobileMenuOpen(false);
  };

  const tree = buildCategoryTree(categories);

  const closeCategories = () => {
    setCategoriesOpen(false);
    setActiveCategory(null);
    setCategoryHistory([]);
  };

  const toggleCategories = () => {
    setCategoriesOpen((prev) => {
      if (prev) {
        setActiveCategory(null);
        setCategoryHistory([]);
      }
      return !prev;
    });
  };

  const drillInto = (node: CategoryNode) => {
    setCategoryHistory((h) => (activeCategory ? [...h, activeCategory] : h));
    setActiveCategory(node);
  };

  const drillBack = () => {
    setActiveCategory(categoryHistory[categoryHistory.length - 1] ?? null);
    setCategoryHistory((h) => h.slice(0, -1));
  };

  const renderDropdownEntry = (node: CategoryNode) => {
    if (node.children.length === 0 || node.depth >= 1) {
      return (
        <Link
          key={node._id}
          href={`/category/${node.slug}`}
          onClick={closeCategories}
          className="block px-4 py-2.5 text-sm text-[var(--ocean-text)] hover:bg-[var(--ocean-surface)] hover:text-[var(--ocean-accent-dark)] transition-colors"
        >
          {node.name}
        </Link>
      );
    }
    return (
      <button
        key={node._id}
        type="button"
        onClick={() => drillInto(node)}
        className="w-full flex items-center justify-between gap-2 px-4 py-2.5 text-left text-sm font-semibold text-[var(--ocean-text)] hover:bg-[var(--ocean-surface)] hover:text-[var(--ocean-accent-dark)] transition-colors"
      >
        <span>{node.name}</span>
        <IconChevronDown
          size={16}
          className="rotate-[-90deg] shrink-0 text-[var(--ocean-text-muted)]"
          aria-hidden="true"
        />
      </button>
    );
  };

  const currentNodes = activeCategory ? activeCategory.children : tree;

  const renderMobileCategory = (node: CategoryNode) => {
    if (node.children.length === 0 || node.depth >= 1) {
      return (
        <Link
          key={node._id}
          href={`/category/${node.slug}`}
          onClick={() => setMobileMenuOpen(false)}
          className="block px-4 py-3 rounded-xl text-[var(--ocean-on-panel)] font-medium hover:bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] hover:text-[var(--ocean-accent)] transition-all"
        >
          {node.name}
        </Link>
      );
    }
    return (
      <button
        key={node._id}
        type="button"
        onClick={() => {
          setMobileCatHistory((h) => (mobileCatActive ? [...h, mobileCatActive] : h));
          setMobileCatActive(node);
        }}
        className="w-full flex items-center justify-between gap-2 px-4 py-3 rounded-xl text-left text-[var(--ocean-on-panel)] font-medium hover:bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] hover:text-[var(--ocean-accent)] transition-all"
      >
        <span>{node.name}</span>
        <IconChevronDown
          size={16}
          className="rotate-[-90deg] shrink-0 text-[var(--ocean-on-panel-muted)]"
          aria-hidden="true"
        />
      </button>
    );
  };

  const navItemClass =
    "text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--ocean-on-panel)] hover:text-[var(--ocean-accent)] transition-colors py-1.5 border-b-2 border-transparent hover:border-[var(--ocean-accent)]";

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-50 ${
          scrolled ? "shadow-md shadow-black/25" : ""
        }`}
      >
        <div className="bg-[var(--ocean-panel-2)] border-b border-[var(--ocean-panel-border)] transition-colors">
          <div className="mx-auto max-w-7xl px-4 md:px-6 flex flex-col lg:block">
            {/* Row 1 — Logo | Search (desktop) | Actions */}
            <div className="order-2 flex items-center justify-between gap-3 md:gap-5 h-14 md:h-16">
              {/* Logo */}
              <div className="shrink-0">
                <Link href="/" aria-label="Saurav Trades home" className="inline-flex items-center">
                  <span className="font-display text-xl min-[380px]:text-2xl md:text-[1.7rem] font-bold leading-none tracking-tight">
                    <span className="text-white">Saurav</span>
                    <span className="text-[var(--ocean-accent)]"> Trades</span>
                  </span>
                </Link>
              </div>

              {/* Desktop Search */}
              <div className="hidden lg:block flex-1 max-w-2xl mx-auto">
                <SearchBar categories={categories} />
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 md:gap-2 justify-end shrink-0">
                {/* Account */}
                {user ? (
                  <div ref={accountRef} className="relative">
                    <button
                      onClick={() => setAccountOpen((prev) => !prev)}
                      aria-haspopup="menu"
                      aria-expanded={accountOpen}
                      aria-label={`Account: ${user.name}`}
                      className="inline-flex items-center justify-center min-w-11 min-h-11 rounded-full text-[var(--ocean-on-panel)] hover:text-[var(--ocean-accent)] transition-colors"
                    >
                      <span className="relative inline-block w-8 h-8 rounded-full ring-2 ring-[var(--ocean-accent)] overflow-hidden bg-[var(--ocean-panel)]">
                        <Avatar user={user} textClassName="text-xs" />
                      </span>
                    </button>

                    {accountOpen && (
                      <div
                        role="menu"
                        aria-label="Account menu"
                        className="absolute right-0 top-full pt-4 w-64"
                      >
                        <div className="rounded-2xl bg-[var(--ocean-surface-light)] shadow-xl border border-[var(--ocean-border)] py-3">
                          <div className="px-5 pb-3 border-b border-[var(--ocean-border)] flex items-center gap-3">
                            <span className="relative inline-block w-10 h-10 shrink-0 rounded-full ring-2 ring-[var(--ocean-accent)] overflow-hidden bg-[var(--ocean-panel)]">
                              <Avatar user={user} />
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-[var(--ocean-text)] truncate">
                                {user.name}
                              </p>
                              <p className="text-xs text-[var(--ocean-text-secondary)] truncate mt-0.5">
                                {user.email}
                              </p>
                            </div>
                          </div>
                          <div className="pt-2 px-2">
                            <a
                              href="/api/auth/logout?next=/"
                              role="menuitem"
                              className="block w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-[var(--ocean-danger)] hover:bg-[var(--ocean-danger)] transition-colors"
                            >
                              Sign out
                            </a>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    href="/login"
                    aria-label="Sign in"
                    className="inline-flex items-center justify-center min-w-11 min-h-11 text-[var(--ocean-on-panel)] hover:text-[var(--ocean-accent)] transition-colors"
                  >
                    <IconUser size={20} aria-hidden="true" />
                  </Link>
                )}

                {/* Cart Button */}
                <Link
                  href="/cart"
                  aria-label={`View cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
                  className="group relative inline-flex flex-col items-center justify-center min-w-11 min-h-11 text-[var(--ocean-on-panel)] hover:text-[var(--ocean-accent)] transition-colors"
                >
                  <span className="relative inline-flex">
                    <IconShoppingCartFilled size={22} aria-hidden="true" />
                    {cartCount > 0 && (
                      <span
                        aria-hidden="true"
                        className="absolute -top-1.5 -left-2 min-w-[18px] h-[18px] px-0.5 rounded-full bg-[var(--ocean-accent)] text-[var(--ocean-accent-dark)] text-[10px] font-bold leading-[18px] text-center ring-2 ring-[var(--ocean-panel-2)]"
                      >
                        {cartCount > 99 ? "99+" : cartCount}
                      </span>
                    )}
                  </span>
                  <span className="hidden md:block text-[10px] font-medium leading-none mt-1 tracking-wide">
                    Cart
                  </span>
                </Link>

                {/* Mobile menu button */}
                <button
                  ref={mobileButtonRef}
                  onClick={() => {
                    setMobileMenuOpen(!mobileMenuOpen);
                    setMobileCatActive(null);
                    setMobileCatHistory([]);
                  }}
                  aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                  aria-expanded={mobileMenuOpen}
                  aria-controls="mobile-menu"
                  className="lg:hidden inline-flex items-center justify-center min-w-11 min-h-11 text-[var(--ocean-on-panel)] hover:text-[var(--ocean-accent)] transition-colors"
                >
                  {mobileMenuOpen ? (
                    <IconX size={22} aria-hidden="true" />
                  ) : (
                    <IconMenu2 size={22} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Row 2 — Mobile Search (smoothly collapses away when scrolled) */}
            <div
              className={`order-1 lg:hidden grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                !mobileSearchHidden
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0 pointer-events-none"
              }`}
              inert={mobileSearchHidden}
            >
              <div
                className={`min-h-0 ${!mobileSearchHidden ? "" : "overflow-hidden"}`}
              >
                <div className="pb-3">
                  <SearchBar
                    categories={categories}
                    onNavigate={() => setMobileMenuOpen(false)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Row 3 — Desktop Navigation */}
          <div className="hidden lg:block border-t border-[var(--ocean-panel-border)]">
            <div className="mx-auto max-w-7xl px-6">
              <nav className="flex items-center gap-4 lg:gap-6 h-11">
                {/* Explore toggle */}
                <button
                  onClick={() => setExploreOpen((prev) => !prev)}
                  aria-haspopup="dialog"
                  aria-expanded={exploreOpen}
                  aria-controls="explore-overlay"
                  className={`${navItemClass} flex items-center gap-1 cursor-pointer ${
                    exploreOpen ? "text-[var(--ocean-accent)] border-[var(--ocean-accent)]" : ""
                  }`}
                >
                  Explore
                  <IconChevronDown
                    size={14}
                    aria-hidden="true"
                    className={`transition-transform duration-200 ${
                      exploreOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {navLinks.map((link) => (
                  <Link key={link.label} href={link.href} className={navItemClass}>
                    {link.label}
                  </Link>
                ))}

                {/* Categories dropdown */}
                <div ref={dropdownRef} className="relative">
                  <button
                    type="button"
                    onMouseEnter={() => setCategoriesOpen(true)}
                    onClick={toggleCategories}
                    aria-haspopup="true"
                    aria-expanded={categoriesOpen}
                    className={`${navItemClass} flex items-center gap-1 cursor-pointer`}
                  >
                    Categories
                    <IconChevronDown
                      size={14}
                      aria-hidden="true"
                      className={`transition-transform duration-200 ${
                        categoriesOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {categoriesOpen && (
                    <div className="absolute left-0 top-full pt-4 w-64 z-10">
                      <div className="rounded-2xl bg-[var(--ocean-surface-light)] shadow-xl border border-[var(--ocean-border)] py-2 max-h-[min(72vh,28rem)] overflow-y-auto overflow-x-hidden">
                        {activeCategory && (
                          <div className="flex items-center gap-1 px-3 pb-1.5 mb-1 border-b border-[var(--ocean-border)]">
                            <button
                              type="button"
                              onClick={drillBack}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ocean-accent-dark)] hover:text-[var(--ocean-text)] transition-colors"
                            >
                              <IconChevronDown
                                size={14}
                                className="rotate-90"
                                aria-hidden="true"
                              />
                              {categoryHistory.length ? "Back" : "All Categories"}
                            </button>
                            <span className="text-xs text-[var(--ocean-text-muted)] truncate">
                              {activeCategory.name}
                            </span>
                          </div>
                        )}
                        {currentNodes.length === 0 ? (
                          <p className="px-4 py-3 text-sm text-[var(--ocean-text-muted)]">
                            No categories yet
                          </p>
                        ) : (
                          currentNodes.map((node) => renderDropdownEntry(node))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </nav>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div
          ref={mobileMenuRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          tabIndex={-1}
          className="mobile-menu-panel lg:hidden fixed inset-x-0 top-0 z-[60] h-screen overflow-y-auto overscroll-contain bg-[var(--ocean-panel-2)] outline-none"
          style={{
            height: "100dvh",
            paddingBottom: "max(1rem, env(safe-area-inset-bottom))",
          }}
        >
          <div className="sticky top-0 z-10 flex min-h-14 items-center justify-between gap-3 border-b border-[var(--ocean-panel-border)] bg-[var(--ocean-panel-2)] px-4 pt-[env(safe-area-inset-top)]">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Saurav Trades home"
              className="inline-flex items-center"
            >
              <span className="font-display text-xl font-bold leading-none tracking-tight">
                <span className="text-white">Saurav</span>
                <span className="text-[var(--ocean-accent)]"> Trades</span>
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-[var(--ocean-on-panel)] transition-colors hover:bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] hover:text-[var(--ocean-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ocean-accent)]"
            >
              <IconX size={22} aria-hidden="true" />
            </button>
          </div>
          <nav className="p-4 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ocean-on-panel)] hover:bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] hover:text-[var(--ocean-accent)] rounded-xl transition-all"
              >
                {link.label}
              </Link>
            ))}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setExploreOpen(true);
              }}
              className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ocean-accent)] bg-[color-mix(in_srgb,var(--ocean-panel)_5%,transparent)] rounded-xl transition-all"
            >
              Explore
              <IconCompass size={18} aria-hidden="true" />
            </button>
            <div className="mt-2 rounded-2xl bg-[color-mix(in_srgb,var(--ocean-panel)_70%,transparent)] p-2">
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ocean-accent)]">
                  Categories
                </span>
                {mobileCatActive && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileCatActive(mobileCatHistory[mobileCatHistory.length - 1] ?? null);
                      setMobileCatHistory((h) => h.slice(0, -1));
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ocean-on-panel-muted)] hover:text-[var(--ocean-on-panel)] transition-colors"
                  >
                    <IconChevronDown size={14} className="rotate-90" aria-hidden="true" />
                    Back
                  </button>
                )}
              </div>
              <div className="pl-2">
                {(mobileCatActive ? mobileCatActive.children : tree).map((node) =>
                  renderMobileCategory(node)
                )}
              </div>
            </div>

            <div className="pt-3 space-y-2">
              {user ? (
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)]">
                  <span className="relative inline-block w-9 h-9 shrink-0 rounded-full ring-2 ring-[var(--ocean-accent)] overflow-hidden bg-[var(--ocean-panel)]">
                    <Avatar user={user} textClassName="text-sm" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--ocean-on-panel)] truncate">{user.name}</p>
                    <p className="text-xs text-[var(--ocean-on-panel-muted)] truncate">{user.email}</p>
                  </div>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] text-[var(--ocean-on-panel)] font-semibold hover:bg-[color-mix(in_srgb,var(--ocean-panel)_20%,transparent)] transition-all"
                >
                  <IconUser size={20} aria-hidden="true" />
                  Sign In
                </Link>
              )}
              <Link
                href="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-[var(--ocean-accent-dark)] text-[var(--ocean-text)] hover:bg-[var(--ocean-accent)] transition-all"
              >
                <IconShoppingCartFilled size={20} aria-hidden="true" />
                Cart ({cartCount})
              </Link>
              {user && (
                <a
                  href="/api/auth/logout?next=/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-[color-mix(in_srgb,var(--ocean-danger)_15%,transparent)] text-[var(--ocean-danger)] border border-[color-mix(in_srgb,var(--ocean-danger)_30%,transparent)] hover:bg-[color-mix(in_srgb,var(--ocean-danger)_25%,transparent)] transition-all"
                >
                  <IconLogout size={20} aria-hidden="true" />
                  Sign out
                </a>
              )}
            </div>
          </nav>
          </div>
        )}

      {/* Explore Overlay */}
      {exploreOpen && (
        <div
          id="explore-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Explore Saurav Trades"
          className="fixed inset-0 z-[70]"
        >
          <div
            className="explore-backdrop absolute inset-0 bg-[color-mix(in_srgb,var(--ocean-panel-deep)_60%,transparent)] backdrop-blur-md"
            onClick={closeExplore}
          />
          <div className="relative flex items-start justify-center w-full h-full p-3 sm:p-5 md:p-8 lg:p-12">
            <div ref={explorePanelRef} tabIndex={-1} className="explore-panel w-full max-w-5xl max-h-full overflow-y-auto bg-[var(--ocean-surface)] rounded-3xl shadow-2xl shadow-black/40 border border-[var(--ocean-panel-border)] outline-none">
              <ExploreOverlay categories={categories} onClose={closeExplore} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}