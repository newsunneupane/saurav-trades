"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronUp } from "lucide-react";

const SHOW_AFTER = 400;

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const pauseTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > SHOW_AFTER);
      const root = document.documentElement;
      root.classList.add("is-scrolling");
      window.clearTimeout(pauseTimer.current);
      pauseTimer.current = window.setTimeout(
        () => root.classList.remove("is-scrolling"),
        150
      );
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(pauseTimer.current);
      document.documentElement.classList.remove("is-scrolling");
    };
  }, []);

  const scrollToTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  const base =
    "back-to-top fixed right-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-[40] inline-flex items-center justify-center min-w-12 min-h-12 rounded-full bg-linear-to-br from-[var(--ocean-panel)] to-[var(--ocean-secondary)] text-[var(--ocean-accent)] shadow-lg shadow-green-900/30 ring-2 ring-[var(--ocean-accent)] transition-all duration-300 hover:shadow-xl hover:shadow-green-900/40 hover:-translate-y-1 active:scale-95 cursor-pointer";
  const visibleClasses = "opacity-100 translate-y-0 pointer-events-auto";
  const hiddenClasses = "opacity-0 translate-y-4 pointer-events-none";

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      tabIndex={visible ? 0 : -1}
      className={base + " " + (visible ? visibleClasses : hiddenClasses)}
      aria-hidden={!visible}
    >
      <ChevronUp size={24} aria-hidden="true" />
    </button>
  );
}