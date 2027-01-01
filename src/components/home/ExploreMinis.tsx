import type { CSSProperties } from "react";
import { Drawing, Facade, Trailer } from "@/components/drawings/kit";
import { useRevealPhase } from "@/components/ui/Reveal";
import s from "./Explore.module.css";

/* ── The tower's panes ─────────────────────────────────────────────────────────────────────────────── */

// The facade in the co1-company still as a plane: a homography from (column, floor) to the still's own
// 3360 by 1440 pixels, fitted to its mullions and transoms (2px off on average). A floor is vision glass
// for its first VISION share, then the spandrel.
const H = [368.752, -146.193, 958.902, 101.672, 593.773, 2.063, 0.016508, -0.086964];
const VISION = 0.7037;
const at = (u: number, v: number) => {
  const w = H[6] * u + H[7] * v + 1;
  return [(H[0] * u + H[1] * v + H[2]) / w, (H[3] * u + H[4] * v + H[5]) / w];
};
// The drone hovers in column 2 of floor 0 (its nozzle at about 2.15, 0.6), so that pane is already clean.
const DRONE = [2.45, 0.35];
const PANES = [-2, -1, 0, 1, 2, 3, 4].flatMap((u) =>
  [-1, 0, 1, 2].flatMap((k) =>
    [true, false].flatMap((vision) => {
      if (u === 2 && k === 0 && vision) return [];
      const [v0, v1] = vision ? [k + 0.055, k + VISION - 0.018] : [k + VISION + 0.028, k + 0.982];
      const box = [at(u + 0.05, v0), at(u + 0.915, v0), at(u + 0.915, v1), at(u + 0.05, v1)];
      if (box.every(([x, y]) => x < 0 || y < 0 || y > 1440)) return [];
      const far = Math.hypot(u + 0.5 - DRONE[0], ((v0 + v1) / 2 - DRONE[1]) * 1.15);
      return [{ id: `${u} ${v0}`, points: box.map((p) => p.map((n) => Math.round(n)).join(" ")).join(" "), far: +far.toFixed(2) }];
    }),
  ),
);

/**
 * The lead still's one motion: its tower stands under a film of dust and, once it is well in view, comes
 * clean pane by pane outward from the drone, the water running down each one. The server's HTML, a page
 * without JavaScript and reduced motion all show the still as it is.
 */
export function PaneWash() {
  const [ref, phase] = useRevealPhase<HTMLSpanElement>(true);
  return (
    <span aria-hidden="true" className={s.wash} data-arrive={phase}>
      {/* What the gate watches: a point part-way down the picture, so the wash starts with the drone in view. */}
      <span ref={ref} className={s.washMark} />
      <svg viewBox="0 0 3360 1440" className="h-full w-full">
        <defs>
          <linearGradient id="explore-dust" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--color-muted-on-dark)" stopOpacity=".5" />
            <stop offset="1" stopColor="var(--color-muted-on-dark)" stopOpacity=".78" />
          </linearGradient>
          <linearGradient id="explore-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".15" />
            <stop offset="1" stopColor="#fff" stopOpacity=".85" />
          </linearGradient>
        </defs>
        {PANES.map((p) => (
          <g key={p.id} style={{ "--far": p.far } as CSSProperties}>
            <polygon className={s.dust} points={p.points} fill="url(#explore-dust)" />
            <polygon className={s.water} points={p.points} fill="url(#explore-water)" />
          </g>
        ))}
      </svg>
    </span>
  );
}

/* ── The fit check: a building under an arch of seven answers ──────────────────────────────────────── */

// Seven segments over 208 degrees round (192, 196), with air between them.
const SPAN = 208 / 7;
const segment = (i: number, r: number) => {
  const p = (deg: number) => `${(192 + r * Math.cos((deg * Math.PI) / 180)).toFixed(1)} ${(196 - r * Math.sin((deg * Math.PI) / 180)).toFixed(1)}`;
  return `M${p(194 - i * SPAN - 4.6)}A${r} ${r} 0 0 1 ${p(194 - (i + 1) * SPAN + 4.6)}`;
};

export function FitMini() {
  const [ref, phase] = useRevealPhase<HTMLSpanElement>(true);
  return (
    <span ref={ref} data-arrive={phase} className={s.mini}>
      <Drawing ground="accent" rest viewBox="0 0 384 250" preserveAspectRatio="xMidYMin meet" className="h-full w-full overflow-visible">
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} d={segment(i, 154)} strokeWidth={17} className={s.answer} data-answer={i === 6 ? "open" : i === 4 ? "partly" : "yes"} style={{ "--i": i } as CSSProperties} />
        ))}
        <Facade x={136} y={94} w={112} h={152} cols={5} rows={7} gap={3} inset={6} pane={(r, c) => ((r * 5 + c * 3) % 7 === 0 ? "dull" : "glass")} />
        <path d="M76 246h246" stroke="var(--d-line)" />
        <Trailer x={284} y={246} scale={0.36} plain />
      </Drawing>
    </span>
  );
}

/* ── The calculator: ten years as ten columns of panes ─────────────────────────────────────────────── */

const YEARS = [3, 3, 4, 4, 5, 6, 6, 7, 8, 9];

export function CostMini() {
  const [ref, phase] = useRevealPhase<HTMLSpanElement>(true);
  return (
    <span ref={ref} data-arrive={phase} className={s.mini}>
      <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMax meet" className="h-full w-full overflow-visible" aria-hidden="true">
        {YEARS.map((n, year) =>
          Array.from({ length: n }, (_, k) => (
            <rect key={`${year}-${k}`} x={20 + year * 36.5} y={226 - k * 23} width="31" height="19" rx="3" className={s.year} style={{ "--i": year, "--k": k } as CSSProperties} data-late={year > 4 ? "" : undefined} />
          )),
        )}
      </svg>
    </span>
  );
}
