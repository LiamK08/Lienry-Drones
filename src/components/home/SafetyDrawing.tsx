import type { CSSProperties } from "react";
import { Drawing, Drone, hoseAt } from "@/components/drawings/kit";
import { safety } from "@/content/home";
import styles from "./SafetyPanel.module.css";

type XY = readonly [number, number];

/** One layout of the drawing, in its own viewBox: `wide` beside the list from 1024, `phone` above it below 768. */
type Plan = {
  id: "wide" | "phone";
  w: number;
  h: number;
  /** The outer faces of the two glass walls. */
  l: number;
  r: number;
  roof: number;
  /** Each floor's top, from the top floor down; the ground is the last. */
  floors: readonly [number, number, number, number];
  /** Where the break line crosses the storey above the ground floor (the building goes on: nothing here is to scale). */
  cut: number;
  dock: { x: number; scale: number };
  drone: { x: number; y: number; scale: number };
  /** The numbered markers, in the list's order. */
  marks: readonly [XY, XY, XY, XY, XY, XY];
  /** The small sheet: no furniture, and the stair, the balcony, the rope and the notice drawn to its width. */
  small?: boolean;
};

const WIDE: Plan = {
  id: "wide",
  w: 684,
  h: 660,
  l: 232,
  r: 520,
  roof: 172,
  floors: [282, 392, 494, 604],
  cut: 436,
  dock: { x: 356, scale: 1.15 },
  drone: { x: 170, y: 236, scale: 0.38 },
  marks: [
    [78, 172],
    [112, 330],
    [292, 214],
    [456, 92],
    [566, 408],
    [72, 500],
  ],
};

const PHONE: Plan = {
  id: "phone",
  w: 350,
  h: 336,
  l: 134,
  r: 262,
  roof: 98,
  floors: [158, 214, 254, 304],
  cut: 228,
  dock: { x: 194, scale: 0.66 },
  drone: { x: 88, y: 136, scale: 0.21 },
  marks: [
    [26, 90],
    [58, 184],
    [192, 128],
    [266, 34],
    [295, 220],
    [35, 234],
  ],
  small: true,
};

const n = (v: number) => +v.toFixed(1);

/** A long break line's kink, 22 wide, centred on `m`: rightwards, and the same kink back again. */
const kink = (m: number) => `H${m - 11}l6-9 10 18 6-9`;
const kinkBack = (m: number) => `H${m + 11}l-6 9-10-18-6 9`;

function Building({ p }: { p: Plan }) {
  const { l, r, roof, floors, cut, w } = p;
  const [f3, f2, f1, g] = floors;
  const m = (l + r) / 2;
  const { small } = p;
  const gap = small ? 13 : 18;
  const slab = small ? 5 : 8;
  const run = small ? 3.6 : 6;
  const core = r - (small ? 48 : 86);
  const rooms: XY[] = [
    [roof + slab + 2, f3],
    [f3 + slab, f2],
    [f1 + slab, g],
  ];
  return (
    <g data-part="building">
      {/* The rooms, a step darker than the sheet, so the building reads as one figure at a glance. */}
      <path d={`M${l} ${roof}H${r}V${cut}${kinkBack(m)}H${l}zM${l} ${cut + gap}${kink(m)}H${r}V${g}H${l}z`} fill="var(--d-face)" fillOpacity=".72" />
      {/* The rooms' contents and the stair, in the quiet line. */}
      <g stroke="var(--d-soft)" strokeWidth="1">
        <path d={`M${core} ${roof + 10}V${cut}M${core} ${cut + gap}V${g}`} />
        {rooms.map(([top, foot], i) => (
          <Stair key={i} x={core + (small ? 4 : 6)} top={top} foot={foot} run={run} />
        ))}
        {small ? (
          <path d={`M${l + 28} ${f2 - 17}h34M${l + 32} ${f2 - 17}v17M${l + 58} ${f2 - 17}v17M${l + 30} ${g}v-19h32v19`} />
        ) : (
          <g>
        {/* Top floor */}
        <Lamp x={l + 104} y={roof + 10} drop={16} />
        <Lamp x={l + 164} y={roof + 10} drop={16} />
        <path d={`M${l + 88} ${f3 - 32}h88M${l + 94} ${f3 - 32}v32M${l + 170} ${f3 - 32}v32M${l + 130} ${f3 - 32}v32`} />
        <Chair x={l + 112} y={f3} />
        <Chair x={l + 152} y={f3} />
        {/* Second floor */}
        <Lamp x={l + 116} y={f3 + 8} drop={24} />
        <path d={`M${l + 78} ${f2 - 30}h76M${l + 116} ${f2 - 30}v28M${l + 100} ${f2}q16-6 32 0`} />
        <Chair x={l + 64} y={f2} flip />
        <Chair x={l + 168} y={f2} />
        <path d={`M${l + 30} ${f3 + 34}h26v34h-26z`} />
        {/* Ground floor */}
        <path d={`M${l + 92} ${g}v-36h64v36M${l + 88} ${g - 36}h72`} />
        <Lamp x={l + 124} y={f1 + 8} drop={20} />
        <Plant x={l + 60} y={g} />
          </g>
        )}
      </g>
      {/* The glass walls, a pane and a rail to each half storey. */}
      {[l, r - 5].map((x) => (
        <g key={x} stroke="var(--d-line)" strokeWidth="1">
          <path d={`M${x} ${roof}h5V${cut}h-5zM${x} ${cut + gap}h5V${g}h-5z`} fill="var(--d-dull)" />
          <path d={`M${x} ${(roof + 10 + f3) / 2}h5M${x} ${(f3 + 8 + f2) / 2}h5M${x} ${(f1 + 8 + g) / 2}h5`} />
        </g>
      ))}
      {/* What the cut passes through is solid: the slabs, the parapets, the ground slab and its footings. */}
      <g fill="var(--d-line)" stroke="none">
        <path d={`M${l + 6} ${roof}H${r - 6}v${slab + 2}H${l + 6}zM${l + 6} ${f3}H${r - 6}v${slab}H${l + 6}zM${l + 6} ${f2}H${r - 6}v${slab}H${l + 6}zM${l + 6} ${f1}H${r - 6}v${slab}H${l + 6}z`} />
        {small ? (
          <path d={`M${l - 2} ${roof - 13}h9v13h-9zM${r - 7} ${roof - 13}h9v13h-9zM${l - 6} ${g}H${r + 6}v6H${l - 6}zM${l - 2} ${g + 6}h10v8h5v6h-20v-6h5zM${r - 8} ${g + 6}h10v8h5v6h-20v-6h5z`} />
        ) : (
          <>
            <path d={`M${l - 3} ${roof - 22}h14v22h-14zM${r - 11} ${roof - 22}h14v22h-14z`} />
            <path d={`M${l - 8} ${g}H${r + 8}v9H${l - 8}z`} />
            <path d={`M${l - 2} ${g + 9}h16v14h8v9h-32v-9h8zM${r - 14} ${g + 9}h16v14h8v9h-32v-9h8z`} />
          </>
        )}
      </g>
      {/* The break: the building goes on between these two lines. */}
      <path d={`M${l - 16} ${cut}${kink(m)}H${r + 16}M${l - 16} ${cut + gap}${kink(m)}H${r + 16}`} stroke="var(--d-line)" />
      {/* The ground and the earth under it. */}
      <path d={`M0 ${g + (small ? 6 : 9)}H${l - 8}M${r + 8} ${g + (small ? 6 : 9)}H${w}`} stroke="var(--d-line)" strokeWidth="2" />
      <path d={`M0 ${g + (small ? 7 : 10)}H${w}v${small ? 16 : 24}H0z`} fill={`url(#safety-earth-${p.id})`} />
    </g>
  );
}

function Stair({ x, top, foot, run }: { x: number; top: number; foot: number; run: number }) {
  const rise = (foot - top) / 2 / 8;
  const across = run * 8;
  const rail = run * 4.3;
  const flight = Array.from({ length: 8 }, () => `v${n(-rise)}h${run}`).join("");
  const mid = (foot + top) / 2;
  return (
    <>
      <path d={`M${x} ${foot}${flight}h${n(run * 3.6)}`} />
      <path d={`M${n(x + across)} ${n(mid)}${Array.from({ length: 8 }, () => `v${n(-rise)}h${-run}`).join("")}`} strokeOpacity=".55" />
      <path d={`M${x + 4} ${n(foot - rail)}l${n(across - 4)} ${n(mid - foot)}M${x + 4} ${n(foot - rail)}v${n(rail - 4)}M${n(x + across)} ${n(mid - rail)}v${n(rail - 4)}`} strokeOpacity=".7" />
    </>
  );
}

const Lamp = ({ x, y, drop }: { x: number; y: number; drop: number }) => <path d={`M${x} ${y}v${drop}M${x - 9} ${y + drop + 8}a9 8 0 0 1 18 0z`} />;
const Chair = ({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) => {
  const s = flip ? -1 : 1;
  return <path d={`M${x + 7 * s} ${y - 34}l${-2 * s} 18h${-12 * s}M${x - 1 * s} ${y - 16}v12M${x - 7 * s} ${y}l${6 * s}-4 ${6 * s} 4`} />;
};
const Plant = ({ x, y }: { x: number; y: number }) => <path d={`M${x - 8} ${y - 16}h16l-3 16h-10zM${x} ${y - 16}c0-16-2-22-12-30M${x} ${y - 16}c0-18 3-24 13-28M${x} ${y - 16}v-34`} />;

/**
 * The sheet's drawing, cut through a building with the system on it: `wide` beside the list, `phone` its own small
 * plan. `open` is the point being read (its marker is filled) and `onPick` makes the markers choose a point; what a
 * choice lights and moves is CSS on the sheet (`data-on`, SafetyPanel.module.css).
 */
export function SafetyDrawing({ open, onPick }: { open?: number; onPick?: (i: number) => void }) {
  return (
    <>
      <Sheet p={WIDE} open={open} onPick={onPick} />
      <Sheet p={PHONE} open={open} onPick={onPick} />
    </>
  );
}

function Sheet({ p, open, onPick }: { p: Plan; open?: number; onPick?: (i: number) => void }) {
  const { w, h, l, r, roof, floors, cut, drone, dock, small } = p;
  const [f3, f2, , g] = floors;
  const [hx, hy] = hoseAt({ ...drone, facing: "right" });
  const dockL = n(dock.x - 60 * dock.scale);
  const hose = small
    ? `M${dockL} ${roof - 9}C${dockL - 7} ${roof - 9} ${l + 12} ${roof - 9} ${l + 8} ${roof - 14}S${l + 5} ${roof - 18} ${l} ${roof - 18}C${l - 42} ${roof - 18} ${l - 98} ${roof - 8} ${l - 98} ${roof + 28}C${l - 98} ${roof + 66} ${n(hx - 2)} ${roof + 82} ${n(hx)} ${n(hy)}`
    : `M${dockL} ${roof - 14}C${n(dockL - 16)} ${roof - 14} ${l + 34} ${roof - 4} ${l + 24} ${roof - 14}S${l + 16} ${roof - 28} ${l + 2} ${roof - 28}C${l - 74} ${roof - 28} ${l - 154} ${roof + 6} ${l - 154} ${roof + 62}C${l - 154} ${roof + 126} ${n(hx - 4)} ${roof + 128} ${n(hx)} ${n(hy)}`;
  const eye: XY = [n(drone.x + 44 * drone.scale), n(drone.y + 3 * drone.scale)];
  // The balcony: how far it stands out, its rail's height and how far apart the posts are.
  const [out, rail, post] = small ? [44, 18, 7] : [66, 30, 10];
  // The rope nobody needs: where it hangs, half its width, where its platform stops and how deep that is.
  const rope = small ? { x: r + 27, half: 13, top: roof - 28, foot: f3 + 14, deep: 16, arm: 16 } : { x: r + 40, half: 22, top: roof - 46, foot: f3 + 34, deep: 26, arm: 26 };
  const limit = small ? w - 14 : w - 30;
  const crown = roof - (small ? 13 : 22);
  const ground = g + (small ? 6 : 9);
  const pane = small ? 46 : 66;
  const tick: XY = small ? [l + 20, f3 - 20] : [l + 30, f3 - 30];
  const place = ([x, y]: XY) => ({ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%` }) as CSSProperties;
  return (
    <div className={styles.drawing} data-plan={p.id} style={{ aspectRatio: `${w} / ${h}` } as CSSProperties}>
      <div role="img" aria-label={safety.drawing.alt}>
        <Drawing ground="accent" viewBox={`0 0 ${w} ${h}`} className={styles.svg}>
          <defs>
            <pattern id={`safety-earth-${p.id}`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <path d="M0 0v9" stroke="var(--d-soft)" strokeWidth="1" />
            </pattern>
            <linearGradient id={`safety-cone-${p.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--color-white)" stopOpacity=".55" />
              <stop offset="1" stopColor="var(--color-white)" stopOpacity=".06" />
            </linearGradient>
          </defs>
          <Building p={p} />

          {/* 5: the rope and its platform, crossed out because nobody hangs there, and the height beside the wall. */}
          <g data-part="rope">
            <g className={styles.rope} stroke="var(--d-soft)" strokeDasharray="4 5">
              <path d={`M${r - rope.arm} ${roof}V${rope.top}H${rope.x + rope.half}M${r - rope.arm} ${n(roof - rope.arm * 0.77)}L${n(r - rope.arm * 0.23)} ${rope.top}`} />
              <path d={`M${rope.x - rope.half} ${rope.top}V${rope.foot}M${rope.x + rope.half} ${rope.top}V${rope.foot}`} />
              <path d={`M${rope.x - rope.half - 6} ${rope.foot}h${rope.half * 2 + 12}v${rope.deep}h${-(rope.half * 2 + 12)}zM${rope.x - rope.half - 6} ${rope.foot + rope.deep * 0.46}h${rope.half * 2 + 12}`} />
            </g>
            <path className={styles.cross} pathLength={1} d={`M${rope.x - rope.half - 2} ${rope.foot - 8}l${rope.half * 2 + 4} ${rope.deep + 16}`} stroke="var(--d-line)" strokeWidth="2.5" />
            <path className={styles.cross} pathLength={1} d={`M${rope.x + rope.half + 2} ${rope.foot - 8}l${-(rope.half * 2 + 4)} ${rope.deep + 16}`} stroke="var(--d-line)" strokeWidth="2.5" />
          </g>
          <g data-part="limit" stroke="var(--d-line)" strokeWidth="1">
            <path d={`M${r + 10} ${crown}H${limit + 10}`} strokeOpacity=".6" />
            <path className={styles.height} pathLength={1} d={`M${limit} ${ground}V${cut + 18}l7-5-14-8 7-5V${crown}`} />
            <path d={`M${limit - 5} ${crown + 5}l10-10M${limit - 5} ${ground + 5}l10-10`} strokeWidth="2" />
          </g>

          {/* 6: the notice at the edge of the site, still to be filled in. */}
          <g data-part="site" stroke="var(--d-line)" transform={small ? `translate(-12 ${n(g * 0.34)}) scale(.66)` : undefined}>
            <path d={`M48 ${g + 8}V${g - 28}M96 ${g + 8}V${g - 28}`} strokeWidth="2" />
            <path d={`M38 ${g - 70}h68v42H38z`} fill="var(--d-face)" />
            <path d={`M47 ${g - 59}h32M47 ${g - 50}h48`} />
            <path className={styles.blank} d={`M47 ${g - 41}h48`} strokeDasharray="3 5" />
          </g>

          {/* 2: the camera's view, down to the balcony. */}
          <g data-part="camera">
            <path className={styles.cone} style={{ transformOrigin: `${eye[0]}px ${eye[1]}px` }} d={`M${eye[0]} ${eye[1]}L${l - out - 3} ${f2 - rail - 4}Q${n(l - out / 2)} ${n(f2 - rail * 0.72)} ${l} ${f2 - rail}z`} fill={`url(#safety-cone-${p.id})`} />
            <path d={`M${l + 6} ${f2}H${l - out}v${small ? 5 : 8}H${l + 6}z`} fill="var(--d-line)" />
            <path d={`M${l - out + 2} ${f2 - rail}H${l}M${Array.from({ length: 7 }, (_, i) => `${l - out + 2 + i * post} ${f2 - rail}v${rail}`).join("M")}`} stroke="var(--d-line)" />
          </g>

          {/* 1 and 4: the dock. */}
          <g data-part="dock">
            <DockCut x={dock.x} y={roof} scale={dock.scale} drone={drone.scale / dock.scale} />
          </g>
          {/* 3: the pane being checked, and its tick. */}
          <g data-part="pane">
            <path d={`M${l + 6} ${f3 - pane + 2}V${f3 - 4}H${l + (small ? 62 : 104)}z`} fill="var(--d-glow)" fillOpacity=".16" />
            <path className={styles.pane} d={`M${l - 1} ${f3 - pane}h7v${pane - 2}h-7z`} fill="var(--d-glow)" stroke="var(--d-glow)" />
            <g transform={`translate(${tick[0]} ${tick[1]}) scale(${small ? 0.8 : 1})`}>
              <circle r="12" fill="var(--color-white)" stroke="none" />
              <path className={styles.tick} pathLength={1} d="M-5.5.5-1.5 4.5 6-4.5" stroke="var(--color-accent)" strokeWidth="2.25" />
            </g>
          </g>
          {/* 1: the tether, a hose with water in it. */}
          <g data-part="hose" stroke="var(--d-line)">
            <path d={hose} strokeWidth={small ? 4 : 5} />
            <path d={hose} strokeWidth="2.4" stroke="var(--color-accent)" />
            <path d={hose} strokeWidth="2.4" stroke="var(--d-water)" className={styles.water} />
          </g>
          <g data-part="drone">
            <Drone {...drone} facing="right" spray reach={small ? 90 : 42} />
          </g>
        </Drawing>
      </div>
      <span aria-hidden="true" className={styles.limit} style={place([limit - (small ? 11 : 13), small ? 262 : 312])}>
        {safety.drawing.limit}
      </span>
      {/* The markers name the parts, and choose them for a pointer or a finger; the list says the same to a keyboard. */}
      {p.marks.map((at, i) => (
        <button key={i} type="button" tabIndex={-1} aria-hidden="true" data-on={i === open ? "" : undefined} onClick={onPick ? () => onPick(i) : undefined} className={styles.mark} style={place(at)}>
          {i + 1}
        </button>
      ))}
    </div>
  );
}

/** The dock with lids that close: two thin lids on hinges, the bay and the louvres as the kit draws them. */
function DockCut({ x, y, scale, drone }: { x: number; y: number; scale: number; drone: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} stroke="var(--d-line)">
      <path className={styles.lid} d="M-60-58h59v-6h-55z" fill="var(--d-face)" style={{ transformOrigin: "-60px -58px" }} />
      <path className={styles.lidRight} d="M60-58H1v-6h55z" fill="var(--d-face)" style={{ transformOrigin: "60px -58px" }} />
      <path d="M-60 0v-58H60V0z" fill="var(--d-face)" />
      <path d="M-54-54H54v30H-54z" fill="var(--d-glow)" fillOpacity=".18" strokeOpacity=".6" />
      <g className={styles.parked}>
        <Drone x={0} y={-24 - 62 * drone} scale={drone} lance={false} />
      </g>
      <path d="M-54-24H54" stroke="var(--d-glow)" strokeWidth="2.5" />
      <path d="M-54-19h51v14h-51zM3-19h51v14H3z" fill="var(--d-shade)" />
      <path d="M-49-15.5h41M-49-12h41M-49-8.5h41M8-15.5h41M8-12h41M8-8.5h41" strokeOpacity=".55" strokeWidth="1" />
      <path d="M-63 0H63" strokeWidth="2.5" />
    </g>
  );
}
