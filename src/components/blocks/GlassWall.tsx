"use client";

import { Dock, Drawing, Drone, Trailer, hoseAt } from "@/components/drawings/kit";
import { WALL, hoseLine, type HoseFrom } from "./glassWallHose";
import { WashRun } from "./WashRun";
import s from "./AccentPanel.module.css";

// The closing panel's picture (AccentPanel.tsx): a tower's glass face in perspective, washed once from its far
// corner to its near edge by the drone on its hose. Everything here is server-rendered and finished: the glass is
// clear and the drone is at the near end. WashRun only winds it back before it scrolls into view, and runs it.
//
// Every line along the wall meets at one point (WALL.vp). A place on the glass is (r, v): r is how far right of
// that point it stands, which also is how large things look there, and v is its height in units of r, down.
const { w: W, h: H, vp, corner } = WALL;
const COLS = 9;
const NEAR = 790;
const TOP = -0.232; // the first pane's head; the parapet stands above it
const EDGE = -0.28;
const FLOOR = 0.196;
const PANE = 0.152; // the rest of a floor is its darker spandrel
const ROWS = 9;

/** Where column line `i` stands: even steps along the wall, so uneven ones on screen. */
const rAt = (i: number) => 1 / (1 / corner - ((1 / corner - 1 / NEAR) * i) / COLS);
const n = (v: number) => +v.toFixed(1);
const pt = (r: number, v: number) => `${n(vp[0] + r)} ${n(vp[1] + r * v)}`;
/** A rectangle on the glass, `c` in columns along the wall and `v` in heights. */
const quad = (c0: number, c1: number, v0: number, v1: number) => {
  const [a, b] = [rAt(c0), rAt(c1)];
  return `M${pt(a, v0)}L${pt(b, v0)} ${pt(b, v1)} ${pt(a, v1)}z`;
};
const GAP = 0.045;

/** A steady scatter, the same in every render. */
const noise = (a: number, b: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// The skyline the clean glass gives back, upside to upside: [from, to, roof], in columns and heights.
const CITY: readonly [number, number, number, 0 | 1][] = [
  [0.2, 1.5, 0.42, 0],
  [1.2, 2.5, 0.16, 1],
  [2.3, 3.4, 0.5, 0],
  [3.1, 4.2, 0.27, 1],
  [4.6, 5.9, 0.4, 0],
  [5.6, 6.4, 0.1, 1],
  [6.2, 7.6, 0.36, 0],
  [7.4, 8.1, 0.22, 1],
  [7.9, 9, 0.44, 0],
];
const TONES = 7;

function build() {
  const sky = Array.from({ length: TONES }, () => "");
  const city = ["", ""];
  let spandrels = "";
  let all = "";
  const dull: { c: number; r: number; d: string }[] = [];
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r < ROWS; r++) {
      const v0 = TOP + r * FLOOR;
      const v1 = v0 + PANE;
      const [near, far] = [rAt(c + 1), rAt(c)];
      // Out of the picture altogether, at any size it is shown.
      if (vp[1] + far * v0 > H + 4 && vp[1] + near * v0 > H + 4) continue;
      if (vp[1] + near * v1 < -90 && vp[1] + far * v1 < -90) continue;
      const [c0, c1] = [c + GAP, c + 1 - GAP];
      const d = quad(c0, c1, v0, v1);
      all += d;
      dull.push({ c, r, d });
      spandrels += quad(c0, c1, v1 + 0.008, v0 + FLOOR - 0.008);
      // The sky: deepest overhead, palest towards the horizon, and no two panes hung quite alike.
      const lift = (v0 + 0.25) / 0.75 + (noise(c, r) - 0.5) * 0.34;
      sky[Math.max(0, Math.min(TONES - 1, Math.round(lift * (TONES - 1))))] += d;
      // The city, cut by each pane and knocked a little out of line in it, as a real curtain wall does.
      const [jx, jy] = [(noise(r, c + 9) - 0.5) * 0.2, (noise(r + 5, c) - 0.5) * 0.05];
      for (const [a, b, roof, tone] of CITY) {
        const [x0, x1, y0] = [Math.max(c0, a + jx), Math.min(c1, b + jx), Math.max(v0, roof + jy)];
        if (x1 > x0 && v1 > y0) city[tone] += quad(x0, x1, y0, v1);
      }
    }
  }
  return { sky, city, spandrels, all, dull };
}
/** The street under the wall, where a trailer stands on it: the wall's foot, in heights, and the street's far edge. */
const FOOT = 1.16;
const FAR = n(vp[1] + corner * FOOT);
/** A row of roofs standing on `foot`, from `lo` to `hi` tall, in steps of about `step`. */
function skyline(seed: number, lo: number, hi: number, step: number, foot: number = H) {
  const under = foot === H ? H + 40 : foot;
  let d = `M-500 ${under}`;
  for (let x = -500, i = 0; x < 700; i++) {
    d += `V${n(foot - lo - (hi - lo) * noise(i, seed) ** 1.6)}`;
    x += step * (0.7 + 1.5 * noise(seed, i));
    d += `H${n(x)}`;
  }
  return `${d}V${under}z`;
}
const wall = build();
const face = `M${pt(corner, EDGE)}L${pt(NEAR, EDGE)} ${vp[0] + NEAR} ${H + 40} ${vp[0] + corner} ${H + 40}z`;
const cap = `M${pt(corner - 3, EDGE - 0.007)}L${pt(NEAR, EDGE - 0.007)} ${pt(NEAR, EDGE + 0.009)} ${pt(corner - 3, EDGE + 0.009)}z`;
const drone = { ...WALL.drone, facing: "right" as const };
const street = `M-500 ${FAR}L${pt(corner, FOOT)} ${pt(NEAR, FOOT)}V${H + 1200}H-500z`;
const [hx, hy] = hoseAt(drone);

/** `from`: the hose comes over the parapet from the dock on the roof, or up from a trailer in the street. */
export function GlassWall({ from }: { from: HoseFrom }) {
  const hose = hoseLine(1, from);
  const roof = from === "roof";
  return (
    <WashRun from={from} className={s.scene}>
      <svg viewBox={`0 0 ${W} ${H}`} className={s.layer} fill="none">
        <defs>
          <clipPath id="wall-panes">
            <path d={wall.all} />
          </clipPath>
          <radialGradient id="wall-sun">
            <stop offset="0" stopColor="var(--color-white)" />
            <stop offset="0.35" stopColor="var(--color-white)" stopOpacity="0.55" />
            <stop offset="1" stopColor="var(--color-white)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="wall-shade" x1="0" x2="1">
            <stop offset="0" stopColor="var(--color-accent-hover)" stopOpacity="0.55" />
            <stop offset="0.4" stopColor="var(--color-accent-hover)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* The real skyline, far off and low, behind the words. */}
        <path className={s.far} d={roof ? skyline(3, 42, 88, 17) : skyline(3, 14, 44, 17, FAR)} />
        <path className={s.nearer} d={roof ? skyline(8, 20, 56, 29) : skyline(8, 3, 24, 29, FAR)} />
        {roof ? (
          <Drawing overflow="visible" className={s.drone}>
            <Dock x={752} y={105} scale={0.56} open />
          </Drawing>
        ) : null}
        <path d={face} className={s.frame} />
        <path d={wall.spandrels} className={s.spandrel} />
        {wall.sky.map((d, i) => (d ? <path key={i} d={d} className={s[`sky${i}`]} /> : null))}
        <path d={wall.city[0]} className={s.city0} />
        <path d={wall.city[1]} className={s.city1} />
        <g clipPath="url(#wall-panes)">
          <ellipse cx="985" cy="186" rx="250" ry="150" fill="url(#wall-sun)" />
          <rect x="680" y="-60" width="520" height="560" fill="url(#wall-shade)" />
          <path className={s.glint} d="M560-80h70l-190 620h-70zM650-80h22l-190 620h-22z" />
        </g>
        {wall.dull.map((p) => (
          <path key={`${p.c}-${p.r}`} data-dull={p.c} d={p.d} className={s.dull} style={{ transitionDelay: `${Math.abs(p.r - 2.5) * 55}ms` }} />
        ))}
        <path d={cap} className={s.cap} />
        {roof ? null : (
          <>
            <path d={street} className={s.street} />
            <Drawing overflow="visible" className={s.drone}>
              <Trailer {...WALL.trailer} load="out" />
            </Drawing>
          </>
        )}
      </svg>
      <svg viewBox={`0 0 ${W} ${H}`} className={s.layer} fill="none" strokeLinecap="round">
        <path data-hose="" d={hose} className={s.hose} />
        <path data-hose="" d={hose} className={s.water} />
      </svg>
      <div data-flight="" className={s.flight}>
        <Drawing viewBox={`0 0 ${W} ${H}`} className={`${s.layer} ${s.drone}`}>
          <defs>
            <linearGradient id="wall-jet" x1="0" x2="1">
              <stop offset="0" stopColor="var(--color-white)" stopOpacity="0.95" />
              <stop offset="0.55" stopColor="var(--color-white)" stopOpacity="0.5" />
              <stop offset="1" stopColor="var(--color-white)" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="wall-wet">
              <stop offset="0" stopColor="var(--color-white)" stopOpacity="0.95" />
              <stop offset="0.45" stopColor="var(--color-white)" stopOpacity="0.5" />
              <stop offset="1" stopColor="var(--color-white)" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* The water where it lands, breaking and running down the glass. */}
          <ellipse cx="1100" cy="352" rx="58" ry="150" fill="url(#wall-wet)" />
          <path className={s.runs} d="M1074 380v90M1088 352v120M1102 338v130M1116 360v110M1131 372v96" />
          <path d="M991 330 1126 262V402L991 337z" fill="url(#wall-jet)" />
          <path d="M991 332 1118 308V356L991 335.500z" fill="url(#wall-jet)" />
          <path className={s.drops} strokeWidth="3" d="M1096 268h.01M1130 279h.01M1066 262h.01M1088 246h.01M1142 256h.01M1052 283h.01M1121 226h.01" />
          <path className={s.drops} strokeWidth="5" d="M1112 252h.01M1079 281h.01M1118 268h.01M1138 303h.01M1072 299h.01M1101 238h.01" />
          <Drone {...drone} spray reach={78} />
          <circle cx={hx} cy={hy} r="2.5" fill="var(--color-ink)" />
        </Drawing>
      </div>
    </WashRun>
  );
}
