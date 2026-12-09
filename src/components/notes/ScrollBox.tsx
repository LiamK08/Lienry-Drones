"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * A note table's frame. Only while its table is wider than the frame (a wide table on a phone) is it a
 * named, focusable region, so the keyboard can scroll it, with a muted line under it saying that it
 * scrolls; a table that fits gives the keyboard no empty stop.
 */
export function ScrollBox({ labelledBy, hint, children }: { labelledBy: string; hint: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScrolls(el.scrollWidth > el.clientWidth + 1));
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, []);
  return (
    <>
      <div ref={ref} role={scrolls ? "region" : undefined} aria-labelledby={scrolls ? labelledBy : undefined} tabIndex={scrolls ? 0 : undefined} className="mt-3 overflow-x-auto rounded-card border border-line">
        {children}
      </div>
      {scrolls ? <p className="mt-2 text-caption text-fg-muted">{hint}</p> : null}
    </>
  );
}
