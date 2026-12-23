"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { DOCK, DRONE, F, FLOORS, ROW, S, hoseTo } from "./plan";

type Place = { x: number; y: number; scale: number };

// The lift off: out of the dock at the size it is parked, up over the lids, and round to the side.
const LIFT = 900;
const PARKED: Place = { x: DOCK.x, y: DOCK.y - 39.5 * DOCK.scale, scale: 0.3 * DOCK.scale };
// One wash: down the building floor by floor, a breath at the foot, then back up while the glass dulls.
const DOWN = 7600;
const REST = 500;
const RISE = 1700;
const LAP = DOWN + REST + RISE;
/** The drone's height when its water reaches floor `r` at the side's far edge. */
const level = (r: number) => F.y + S.dy + (r + 0.5) * ROW - 31 * DRONE.scale;
const TOP = level(-0.35);
const FOOT = level(FLOORS - 0.9);

const ease = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
const soft = (k: number) => k * k * (3 - 2 * k);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Where the drone is `t` ms into a lap, and whether its water is on. */
function lap(t: number): Place & { wash: boolean } {
  const sway = Math.sin(t / 620) * 3;
  if (t < DOWN) {
    // Even all the way down, eased only at the two ends.
    const k = t / DOWN;
    const e = k < 0.08 ? (k * k) / 0.16 : k > 0.92 ? 0.92 - 0.04 + 0.04 + ((k - 0.92) - ((k - 0.92) ** 2) / 0.16) : k - 0.04;
    return { x: DRONE.x + sway - 4, y: mix(TOP, FOOT, Math.min(1, e / 0.96)), scale: DRONE.scale, wash: true };
  }
  if (t < DOWN + REST) return { x: DRONE.x + sway - 4, y: FOOT, scale: DRONE.scale, wash: false };
  const k = soft((t - DOWN - REST) / RISE);
  return { x: DRONE.x + sway - 4 + Math.sin(k * Math.PI) * 14, y: mix(FOOT, TOP, k), scale: DRONE.scale, wash: false };
}

/**
 * Flies the drone and carries its hose, a frame at a time, by writing to the drawing itself so nothing
 * renders again: out of the dock and round to the side as it goes up (`up`), then, on the result (`work`), down
 * the building washing it floor by floor, back up as the glass dulls, and again. `run` holds it all where it
 * stands (off screen, a hidden tab, the pause button). Without script, and under reduced motion, the drone is
 * where the drawing puts it and the building is already clean.
 */
export function useFlight(svg: RefObject<SVGSVGElement | null>, { up, work, run }: { up: boolean; work: boolean; run: boolean }) {
  const reduce = usePrefersReducedMotion();
  // Time spent in the lift and in the wash, kept across holds; where the drone last was.
  const spent = useRef({ lift: 0, wash: 0 });
  const place = useRef<Place>(DRONE);

  const put = (p: Place, wash: boolean) => {
    const el = svg.current;
    if (!el) return;
    place.current = p;
    el.querySelector("[data-drone]")?.setAttribute("transform", `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${p.scale.toFixed(4)})`);
    const d = hoseTo(p);
    el.querySelectorAll("[data-hose]").forEach((h) => h.setAttribute("d", d));
    el.querySelector("[data-spray]")?.toggleAttribute("data-on", wash);
  };

  // A new answer starts the lift again, from the dock, before the drawing is painted.
  useLayoutEffect(() => {
    spent.current = { lift: 0, wash: 0 };
    if (up && !reduce) put(PARKED, false);
  }, [up, reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = svg.current;
    if (!el || !up || reduce || !run) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const was = spent.current;
      if (was.lift < LIFT) {
        was.lift += dt;
        const k = Math.min(1, was.lift / LIFT);
        const go = ease(k);
        // Up first, then out and down to the side, growing as it comes toward the eye.
        const over = Math.sin(Math.min(1, k * 1.15) * Math.PI) * 74;
        put({ x: mix(PARKED.x, DRONE.x, soft(Math.max(0, (k - 0.14) / 0.86))), y: mix(PARKED.y, DRONE.y, go) - over, scale: mix(PARKED.scale, DRONE.scale, soft(Math.min(1, k * 1.2))) }, false);
      } else if (work) {
        was.wash += dt;
        const t = was.wash % LAP;
        const p = lap(t);
        // Eases from wherever the lift left it into the lap.
        const join = soft(Math.min(1, was.wash / 900));
        put({ x: mix(DRONE.x, p.x, join), y: mix(DRONE.y, p.y, join), scale: DRONE.scale }, p.wash && was.wash > 700);
        el.querySelectorAll<SVGPathElement>("[data-floor]").forEach((f) => {
          const r = Number(f.dataset.floor);
          const done = p.wash ? was.wash > 700 && p.y >= level(r) - 6 : t < DOWN + REST + 200;
          f.toggleAttribute("data-clean", done);
        });
      } else return;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [svg, up, work, run, reduce]); // eslint-disable-line react-hooks/exhaustive-deps
}
