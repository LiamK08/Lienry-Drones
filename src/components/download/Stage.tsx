"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import c from "./Stage.module.css";

// One pause for every picture on the page: pressing it on one stops them all.
let paused = false;
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const setPaused = (v: boolean) => {
  paused = v;
  listeners.forEach((cb) => cb());
};

/**
 * The clock of one coded picture. The server renders it finished and still; this only marks the element, and
 * the picture's own CSS does the moving:
 *   data-phase="hidden"   below the fold when the page hydrated: the picture waits at its first moment
 *   data-phase="visible"  it has come into view: it assembles, once
 *   data-live             its quiet loop may run (motion is allowed)
 *   data-on               on screen, in a visible tab: the only time anything moves
 *   data-settled          it has assembled, so from here the pointer over it holds the loop
 * The round button pauses every picture on the page. Under reduced motion nothing is marked and no button is
 * drawn. No state is kept here, so nothing inside re-renders.
 */
export function Stage({ children, ground, className = "", settle = 4000, pause = "right-1 top-1", tone = "light" }: { children: ReactNode; /** The frame's ground. */ ground: string; className?: string; settle?: number; pause?: string; tone?: "light" | "dark" }) {
  const root = useRef<HTMLDivElement>(null);
  const stopped = useSyncExternalStore(subscribe, () => paused, () => false);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    let onScreen = false;
    let first = true;
    const sync = () => {
      if (onScreen && document.visibilityState === "visible") el.dataset.on = "";
      else delete el.dataset.on;
    };
    const live = () => {
      el.dataset.live = "";
      timer = window.setTimeout(() => (el.dataset.settled = ""), settle);
    };
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1];
        onScreen = e.isIntersecting;
        if (first) {
          first = false;
          // Already on screen, or above it: it stays finished and only its loop starts.
          if (!e.isIntersecting && e.boundingClientRect.top >= window.innerHeight && !paused) el.dataset.phase = "hidden";
          else live();
        } else if (el.dataset.phase === "hidden" && e.intersectionRatio >= 0.24) {
          el.dataset.phase = "visible";
          live();
        }
        sync();
      },
      { threshold: [0, 0.25] },
    );
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [settle]);

  return (
    <div ref={root} data-stage="" data-paused={stopped ? "" : undefined} className={`${c.stage} ${className}`}>
      <div className={`${c.frame} ${ground}`}>{children}</div>
      <button
        type="button"
        onClick={() => setPaused(!stopped)}
        aria-label={stopped ? "Play the moving pictures" : "Pause the moving pictures"}
        className={`group/pause absolute z-20 flex size-11 items-center justify-center rounded-pill focus-visible:-outline-offset-4 motion-reduce:hidden [@media(scripting:none)]:hidden ${pause}`}
      >
        <span className={`flex size-7 items-center justify-center rounded-pill transition-colors duration-200 ease-instrument ${tone === "dark" ? "bg-white/15 text-white group-hover/pause:bg-white/30" : "bg-white/70 text-accent group-hover/pause:bg-white"}`}>
          <svg viewBox="0 0 16 16" className="size-3" fill="currentColor" aria-hidden="true">
            {stopped ? <path d="M5 3.5v9l7.5-4.5z" /> : <path d="M4.5 3.5h2.25v9H4.5zM9.25 3.5h2.25v9H9.25z" />}
          </svg>
        </span>
      </button>
    </div>
  );
}
