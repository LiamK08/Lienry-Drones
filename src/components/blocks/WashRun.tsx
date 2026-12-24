"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { WALL, hoseLine, type HoseFrom } from "./glassWallHose";

const LASTS = 3400;
const FROM = 0.3;

/** Away gently, in gently, and even between. */
const ease = (t: number) => (t < 0.5 ? 2 * t * t * (1.6 - 1.2 * t) : 1 - 2 * (1 - t) * (1 - t) * (1.6 - 1.2 * (1 - t)));

/**
 * Washes the wall it holds (GlassWall.tsx), once. The server's picture is the finished one, and it stays so
 * without this script, under reduced motion, and where the panel is already on screen. Otherwise the panes go
 * dull while the panel is still below the fold, and when it arrives the drone flies the wall from its far corner,
 * its hose following, each column clearing as the water reaches it. Things move only while the panel shows.
 */
export function WashRun({ from, className, children }: { from: HoseFrom; className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    const flight = el.querySelector<HTMLElement>("[data-flight]")!;
    const hoses = [...el.querySelectorAll("[data-hose]")];
    const panes = [...el.querySelectorAll<SVGPathElement>("[data-dull]")].map((p) => ({ p, at: p.getBBox().x - WALL.vp[0] }));
    let raf = 0;
    let ran = false;
    const place = (k: number) => {
      flight.style.transform = k < 1 ? `scale(${k.toFixed(4)})` : "";
      const d = hoseLine(k, from);
      for (const h of hoses) h.setAttribute("d", d);
      for (const { p, at } of panes) p.toggleAttribute("data-wet", at < WALL.reach * k);
    };
    const run = () => {
      ran = true;
      el.dataset.wash = "run";
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - t0) / LASTS));
        place(FROM + (1 - FROM) * ease(t));
        if (t < 1) raf = requestAnimationFrame(step);
        else el.dataset.wash = "done";
      };
      raf = requestAnimationFrame(step);
    };
    let first = true;
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1];
        el.toggleAttribute("data-live", e.isIntersecting);
        if (first && !e.isIntersecting && e.boundingClientRect.top > 0) {
          el.dataset.wash = "dull";
          place(FROM);
        } else if (first) ran = true;
        first = false;
        if (!ran && e.intersectionRatio >= 0.45) run();
      },
      { threshold: [0, 0.45] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      delete el.dataset.wash;
      place(1);
    };
  }, [reduce, from]);
  return (
    <div ref={ref} data-from={from} aria-hidden="true" className={className}>
      {children}
    </div>
  );
}
