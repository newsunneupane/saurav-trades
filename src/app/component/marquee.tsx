"use client";

import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";

const RESUME_DELAY_MS = 1000;
const DRAG_THRESHOLD_PX = 8;
const GAP_PX = 12;

const subscribeReducedMotion = (callback: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
};
const getReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getReducedMotionServer = () => false;

interface MarqueeProps {
  children: ReactNode;
  duration?: number;
  ariaLabel?: string;
  className?: string;
}

export default function Marquee({
  children,
  duration = 45,
  ariaLabel,
  className = "",
}: MarqueeProps) {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getReducedMotionServer
  );

  const trackRef = useRef<HTMLDivElement>(null);
  const reducedRef = useRef(false);
  const pausedRef = useRef(false);
  const dragActiveRef = useRef(false);
  const draggedRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const offsetRef = useRef(0);
  const copyWidthRef = useRef(1);
  const stepRef = useRef(250);
  const lastTsRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const inViewRef = useRef(true);

  useEffect(() => {
    reducedRef.current = reducedMotion;
  }, [reducedMotion]);

  const wrapOffset = (o: number) => {
    const cw = copyWidthRef.current || 1;
    const r = ((o % cw) + cw) % cw;
    return -cw + r;
  };

  const applyOffset = (o: number) => {
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${o}px, 0, 0)`;
    }
  };

  const measure = () => {
    const track = trackRef.current;
    if (!track || !track.children[0]) return;
    const copy1 = track.children[0] as HTMLElement;
    const copy2 = track.children[1] as HTMLElement | undefined;
    let cw = copy1.getBoundingClientRect().width;
    if (copy2) {
      const d = copy2.getBoundingClientRect().left - copy1.getBoundingClientRect().left;
      if (d > 0) cw = d;
    }
    if (cw > 0) copyWidthRef.current = cw;
    const first = copy1.children[0] as HTMLElement | undefined;
    const second = copy1.children[1] as HTMLElement | undefined;
    if (first) {
      const s = second
        ? second.getBoundingClientRect().left - first.getBoundingClientRect().left
        : first.offsetWidth + GAP_PX;
      if (s > 0) stepRef.current = s;
    }
  };

  useEffect(() => {
    measure();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && trackRef.current) {
      ro = new ResizeObserver(measure);
      ro.observe(trackRef.current);
    }
    return () => ro?.disconnect();
  }, []);

  const pause = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    pausedRef.current = true;
  };

  const scheduleResume = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      pausedRef.current = false;
      startLoopRef.current();
    }, RESUME_DELAY_MS);
  };

  const shift = (delta: number) => {
    offsetRef.current = wrapOffset(offsetRef.current + delta);
    applyOffset(offsetRef.current);
    pause();
    scheduleResume();
  };

  const startLoopRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canRun = () =>
      document.visibilityState === "visible" &&
      inViewRef.current &&
      !reducedRef.current &&
      !pausedRef.current &&
      !dragActiveRef.current;

    const start = () => {
      if (rafRef.current !== null) return;
      lastTsRef.current = null;
      rafRef.current = requestAnimationFrame(tick);
    };
    startLoopRef.current = start;

    const tick = (ts: number) => {
      if (canRun()) {
        if (lastTsRef.current !== null) {
          const dt = (ts - lastTsRef.current) / 1000;
          const cw = copyWidthRef.current || 1;
          offsetRef.current = wrapOffset(offsetRef.current - (cw / duration) * dt);
          applyOffset(offsetRef.current);
        }
        lastTsRef.current = ts;
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries[0]?.isIntersecting ?? true;
        if (inViewRef.current) start();
      },
      { rootMargin: "120px" }
    );
    if (trackRef.current) io.observe(trackRef.current);

    const onResume = () => {
      if (document.visibilityState === "visible") start();
    };
    document.addEventListener("visibilitychange", onResume);

    start();

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onResume);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [duration]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragActiveRef.current = true;
    draggedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
    pause();
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragActiveRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > DRAG_THRESHOLD_PX) draggedRef.current = true;
    offsetRef.current = wrapOffset(dragStartOffsetRef.current + dx);
    applyOffset(offsetRef.current);
  };

  const handlePointerUp = () => {
    dragActiveRef.current = false;
    scheduleResume();
  };

  const handlePointerLeave = () => {
    dragActiveRef.current = false;
    scheduleResume();
  };

  const handlePointerCancel = () => {
    dragActiveRef.current = false;
    scheduleResume();
  };

  const handleClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (draggedRef.current) {
      e.preventDefault();
      draggedRef.current = false;
    }
  };

  const arrows = (
    <>
      <button
        type="button"
        onClick={() => shift(stepRef.current)}
        aria-label="Scroll left"
        className="hidden sm:flex absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-10 size-9 sm:size-10 items-center justify-center rounded-full bg-[#F3EAD4] text-[#0E2A20] ring-1 ring-[#0E2A20]/10 shadow-md transition-all duration-300 hover:bg-[#123A2B] hover:text-[#fdba74] hover:shadow-lg active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fdba74] cursor-pointer"
      >
        <IconChevronLeft size={20} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => shift(-stepRef.current)}
        aria-label="Scroll right"
        className="hidden sm:flex absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-10 size-9 sm:size-10 items-center justify-center rounded-full bg-[#F3EAD4] text-[#0E2A20] ring-1 ring-[#0E2A20]/10 shadow-md transition-all duration-300 hover:bg-[#123A2B] hover:text-[#fdba74] hover:shadow-lg active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fdba74] cursor-pointer"
      >
        <IconChevronRight size={20} aria-hidden="true" />
      </button>
    </>
  );

  const trackProps = {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerUp,
    onPointerLeave: handlePointerLeave,
    onPointerCancel: handlePointerCancel,
    onDragStart: (e: ReactMouseEvent) => e.preventDefault(),
  };

  return (
    <div className={`relative ${className}`}>
      <div
        ref={trackRef}
        className="marquee-track overflow-hidden"
        role="group"
        aria-label={ariaLabel}
        style={{ touchAction: "pan-y" }}
        onClick={handleClick}
        {...trackProps}
      >
        <div className="marquee-group">{children}</div>
        <div className="marquee-group" aria-hidden="true">
          {children}
        </div>
      </div>
      {arrows}
    </div>
  );
}