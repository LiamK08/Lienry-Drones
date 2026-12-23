"use client";

import { useEffect, type ReactNode } from "react";
import { useRevealPhase } from "@/components/ui/Reveal";

/**
 * An outcome chapter's scene: the box its ground and its cards stand in. The server sends it finished; this
 * leaf only adds the arrival (`data-phase`: hidden while it waits below the fold, visible once it scrolls in)
 * and lets the scene's one quiet loop run while it is on screen in a visible tab (`data-live`). Both are read by
 * OutcomeChapters.module.css, which also holds the loop under the pointer and keyboard focus. Without
 * JavaScript, or under reduced motion, the scene stands as it was sent.
 */
export function ChapterScene({ className = "", children }: { className?: string; children: ReactNode }) {
  const [ref, phase] = useRevealPhase<HTMLDivElement>(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let onScreen = false;
    const sync = () => {
      if (onScreen && document.visibilityState === "visible") el.dataset.live = "";
      else delete el.dataset.live;
    };
    const io = new IntersectionObserver(
      (entries) => {
        onScreen = entries[entries.length - 1].isIntersecting;
        sync();
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [ref]);
  return (
    <div ref={ref} data-phase={phase} className={className}>
      {children}
    </div>
  );
}
