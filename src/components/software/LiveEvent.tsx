"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { CELLS } from "@/components/three/software/dims";
import { FACADE_MAP_SIZE, facadeCellBox } from "./FacadeMap";
import styles from "./LiveEvent.module.css";

// The hero window's one event, Demo data like everything the window shows (/platform only, through
// SoftwareWindow's `liveEvent`): about 3s after the window's lower half comes into view, the facade
// map's flagged cell sends three soft rings and a new row arrives at the top of the inspector's figures,
// the re-scan's debris flag on that level. Once per view; decorative and aria-hidden.

/** How long the window's lower half is in view, with the tab visible, before the event plays. */
const DELAY_MS = 3000;

/** The flagged cell: the east facade's heaviest debris, as the re-scan shaded it. */
const FLAG = CELLS.reduce((best, c, i) => (c.face === "E" && (best < 0 || c.debris > CELLS[best].debris) ? i : best), -1);
const FLAG_CELL = CELLS[FLAG];
const box = facadeCellBox(FLAG);
const AT = { left: `${((box.x + box.width / 2) / FACADE_MAP_SIZE.width) * 100}%`, top: `${((box.y + box.height / 2) / FACADE_MAP_SIZE.height) * 100}%` };

export type LiveEventPhase = "idle" | "on";

/**
 * Arms the event on a sentinel (put it about three quarters down the window): it plays once the sentinel
 * has been on screen for DELAY_MS with the tab visible. Scrolling away or hiding the tab first cancels the
 * count, and it starts again on return. Under reduced motion it never plays: the CSS shows the finished
 * list. Off (`enabled` false) it does nothing.
 */
export function useLiveEvent(enabled: boolean): [RefObject<HTMLSpanElement | null>, LiveEventPhase] {
  const ref = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<LiveEventPhase>("idle");
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el || phase === "on") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    let inView = false;
    const arm = () => {
      window.clearTimeout(timer);
      timer = 0;
      if (inView && document.visibilityState === "visible") timer = window.setTimeout(() => setPhase("on"), DELAY_MS);
    };
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      arm();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", arm);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
      document.removeEventListener("visibilitychange", arm);
    };
  }, [enabled, phase]);
  return [ref, phase];
}

/** The rings over the flagged cell: lay it inside the map's own box (relative), over the map. */
export function LiveEventRing() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      <span className={styles.ring} style={AT} />
    </span>
  );
}

/**
 * The new row, first in the inspector's figures (a `dl`), as a figure of its own on one line, so the
 * inspector keeps its height in the window's widest layout (a 256px column): the debris sign and the
 * flag with its level, then a small New tag. The figure under it takes the hairline between them, and
 * "Next scheduled clean" under that says when it is cleaned. Decorative: the map shows the same flag.
 */
export function LiveEventRow() {
  return (
    <div aria-hidden="true" className={`flex items-center justify-between gap-3 py-2 ${styles.row}`}>
      <dt className="flex min-w-0 items-center gap-1.5 text-caption text-ink">
        <span className="size-1.5 shrink-0 rounded-full bg-debris" />
        <span className="truncate">
          Debris flagged, level {FLAG_CELL.floor + 1}
        </span>
      </dt>
      <dd className="shrink-0 rounded-hard bg-fit-partly-soft px-1 py-px text-[0.6875rem] leading-tight text-debris-text">New</dd>
    </div>
  );
}
