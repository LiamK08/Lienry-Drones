"use client";

import { Drawing, Drone, DRONE_AT, Trailer } from "@/components/drawings/kit";
import { at, COLS, DUST, grain, panels, patch, ROWS, type FieldSpec } from "./panelField";
import s from "./PanelArray.module.css";

const n = (v: number) => Math.round(v * 10) / 10;

/** The wiring between the cells: three lines up each panel and five across, fewer where the rows are far off. */
function cells(f: FieldSpec) {
  let d = "";
  for (let r = 0; r < ROWS; r++) {
    const ups = r < 6 ? [0.25, 0.5, 0.75] : [0.5];
    const overs = r < 3 ? [1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6] : r < 6 ? [1 / 3, 2 / 3] : [];
    for (let c = 0; c < COLS; c++) {
      const line = (a: readonly [number, number], b: readonly [number, number]) => `M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`;
      for (const u of ups) d += line(at(f, r, c, u, 0), at(f, r, c, u, 1));
      for (const v of overs) d += line(at(f, r, c, 0, v), at(f, r, c, 1, v));
    }
  }
  return d;
}

/** One edge of every panel: its lit back rim (v 1) or its lower rail (v 0). */
function rims(f: FieldSpec, v: 0 | 1, from = 0, to = ROWS) {
  let d = "";
  for (let r = from; r < to; r++)
    for (let c = 0; c < COLS; c++) {
      const a = at(f, r, c, 0, v);
      const b = at(f, r, c, 1, v);
      d += `M${n(a[0])} ${n(a[1])}H${n(b[0])}`;
    }
  return d;
}

const ground = (f: FieldSpec, r: number) => f.horizon + (f.drop * f.near) / (f.near + r);

/** Two legs under every panel, from its rail to the ground. */
function legs(f: FieldSpec) {
  let d = "";
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      for (const u of [0.16, 0.84]) {
        const [x, y] = at(f, r, c, u, 0);
        d += `M${n(x)} ${n(y)}V${n(ground(f, r))}`;
      }
  return d;
}

/** The shadow each row throws towards the reader, away from the light. */
function shade(f: FieldSpec) {
  let d = "";
  for (let r = 0; r < ROWS; r++) {
    const z = f.near / (f.near + r);
    const [ax] = at(f, r, 0, 0, 0);
    const [bx] = at(f, r, COLS - 1, 1, 0);
    const y = ground(f, r);
    d += `M${n(ax)} ${n(y - f.raise * z)}H${n(bx)}L${n(bx - 4 * z)} ${n(y + f.raise * z * 1.1)}H${n(ax - 16 * z)}Z`;
  }
  return d;
}

/** The ground's own perspective: the tracks between the columns, on to the horizon and out past the array. */
function tracks(f: FieldSpec) {
  let d = "";
  for (let i = -24; i <= 24; i++) {
    const x = (i / 5) * f.half;
    d += `M${n(f.cx + x * 0.1)} ${n(f.horizon + f.drop * 0.1)}L${n(f.cx + x * 1.05)} ${n(f.horizon + f.drop * 1.05)}`;
  }
  return d;
}

/** Specks scattered over the dust's tile, no two sets alike. */
function grit(set: number) {
  let d = "";
  for (let i = 0; i < 46; i++) d += `M${n(1 + 88 * grain(i, set, 1.7))} ${n(1 + 52 * grain(set, i, 2.3))}h.01`;
  return d;
}

/** Low hills along the horizon, a silhouette against the last light, on past the drawing's sides (wide screens). */
function hills(f: FieldSpec) {
  let d = `M${n(-0.4 * f.w)} ${f.horizon}`;
  for (let i = -20; i <= 68; i++) {
    const t = i / 48;
    const y = 0.42 + 0.3 * Math.sin(t * 9.1 + 1.2) + 0.2 * Math.sin(t * 21 + 0.4) + 0.08 * Math.sin(t * 47);
    d += `L${n(t * f.w)} ${n(f.horizon - Math.max(0.05, y) * f.w * 0.0125 - 1)}`;
  }
  return `${d}V${f.horizon}Z`;
}

/**
 * The array at dusk, still: the hills, the ground, a hundred panels of blue glass with the last light lying
 * across them, the dust on the panels the first figure takes, and the trailer parked beside them. Everything that moves is drawn
 * over it (PanelArrayStage), which also moves the dust: each dulled panel is a `data-dust` group.
 */
export function PanelArrayScene({ id, field: f, cover, className }: { id: string; field: FieldSpec; cover: readonly number[]; className: string }) {
  const url = (name: string) => `url(#${id}-${name})`;
  const all = panels(f);
  const top = f.horizon + 40 * (f.w / 1440);
  const speck = f.w > 600 ? 1 : 0.62;
  return (
    <Drawing ground="night" rest viewBox={`0 0 ${f.w} ${f.h}`} className={className} data-field={f.w}>
      <defs>
        <linearGradient id={`${id}-glass`} gradientUnits="userSpaceOnUse" x1="0" y1={top} x2="0" y2={f.horizon + f.drop}>
          <stop offset="0" stopColor="var(--color-accent-on-night)" />
          <stop offset=".45" stopColor="var(--color-accent)" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--color-accent-hover) 82%, var(--color-night))" />
        </linearGradient>
        <radialGradient id={`${id}-light`} gradientUnits="userSpaceOnUse" cx={f.sun} cy={f.horizon} r={f.w * 0.46} gradientTransform={`translate(${f.sun} ${f.horizon}) scale(.8 1) translate(${-f.sun} ${-f.horizon})`}>
          <stop offset="0" stopColor="var(--color-white)" stopOpacity=".95" />
          <stop offset=".3" stopColor="var(--color-sky)" stopOpacity=".72" />
          <stop offset=".5" stopColor="var(--color-accent-on-dark)" stopOpacity=".46" />
          <stop offset=".74" stopColor="var(--color-water)" stopOpacity=".2" />
          <stop offset="1" stopColor="var(--color-water)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-sheen`} gradientUnits="userSpaceOnUse" x1={f.w * 0.2} y1={f.horizon} x2={f.w * 0.72} y2={f.horizon + f.drop}>
          <stop offset=".3" stopColor="var(--color-white)" stopOpacity="0" />
          <stop offset=".31" stopColor="var(--color-white)" stopOpacity=".11" />
          <stop offset=".43" stopColor="var(--color-white)" stopOpacity=".03" />
          <stop offset=".44" stopColor="var(--color-white)" stopOpacity="0" />
          <stop offset=".5" stopColor="var(--color-white)" stopOpacity="0" />
          <stop offset=".51" stopColor="var(--color-white)" stopOpacity=".07" />
          <stop offset=".56" stopColor="var(--color-white)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-track`} gradientUnits="userSpaceOnUse" x1="0" y1={f.horizon + f.drop * 0.1} x2="0" y2={f.horizon + f.drop}>
          <stop offset="0" stopColor="var(--color-accent-on-dark)" stopOpacity="0" />
          <stop offset=".25" stopColor="var(--color-accent-on-dark)" stopOpacity=".2" />
          <stop offset="1" stopColor="var(--color-accent-on-dark)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-hill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--color-accent-hover)" stopOpacity=".85" />
          <stop offset="1" stopColor="var(--color-night)" />
        </linearGradient>
        <linearGradient id={`${id}-dust`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="color-mix(in srgb, var(--color-debris) 55%, var(--color-border-strong))" />
          <stop offset=".55" stopColor="color-mix(in srgb, var(--color-debris-on-dark) 88%, var(--color-border-strong))" />
          <stop offset="1" stopColor="var(--color-debris-on-dark)" />
        </linearGradient>
        <pattern id={`${id}-speck`} patternUnits="userSpaceOnUse" width={90 * speck} height={54 * speck} viewBox="0 0 90 54">
          <path d={grit(0)} stroke="var(--color-night)" strokeOpacity=".3" strokeWidth={1.2 * speck} />
          <path d={grit(1)} stroke="var(--color-sky)" strokeOpacity=".34" strokeWidth={speck} />
          <path d={grit(2)} stroke="var(--color-debris-text)" strokeOpacity=".5" strokeWidth={2.2 * speck} />
        </pattern>
      </defs>

      <path d={hills(f)} fill={url("hill")} />
      <path d={tracks(f)} stroke={url("track")} strokeWidth="1" />
      <path d={shade(f)} fill="var(--color-black)" fillOpacity=".34" />
      <path d={legs(f)} stroke="var(--color-border-strong)" strokeWidth={f.w > 600 ? 2 : 1.2} strokeLinecap="butt" />
      <path d={all} fill={url("glass")} />
      <path d={panels(f, (r, c) => grain(r, c) > 0.68)} fill="var(--color-night)" fillOpacity=".2" />
      <path d={panels(f, (r, c) => grain(r, c) < 0.26)} fill="var(--color-accent-on-dark)" fillOpacity=".12" />
      <path d={all} fill={url("light")} />
      <path d={panels(f, undefined, 0.58)} fill="var(--color-accent-on-dark)" fillOpacity=".1" />
      <path d={panels(f, undefined, 0.82)} fill="var(--color-accent-on-dark)" fillOpacity=".16" />
      <path d={all} fill={url("sheen")} />
      <path d={cells(f)} stroke="var(--color-night)" strokeOpacity=".34" strokeWidth=".8" />
      <path d={rims(f, 0, 0, 5)} stroke="var(--color-muted-on-dark)" strokeWidth={f.w > 600 ? 2.5 : 1.5} strokeLinecap="butt" />
      <path d={rims(f, 0, 5)} stroke="var(--color-muted-on-dark)" strokeOpacity=".7" strokeWidth="1" strokeLinecap="butt" />
      <path d={rims(f, 1, 0, 5)} stroke="var(--color-sky)" strokeOpacity=".85" strokeWidth="1.25" />
      <path d={rims(f, 1, 5)} stroke="var(--color-sky)" strokeOpacity=".7" strokeWidth=".8" />

      {DUST.map(([r, c], i) => {
        const d = patch(f, r, c, 0, 1, cover[i] || 1);
        return (
          <g key={i} data-dust={i} opacity={cover[i] ? 1 : 0}>
            <path d={d} fill={url("dust")} fillOpacity=".9" />
            <path d={d} fill={url("speck")} />
          </g>
        );
      })}

      <ellipse cx={f.trailer.x + 8 * f.trailer.scale} cy={f.trailer.y + 1} rx={88 * f.trailer.scale} ry={8 * f.trailer.scale} fill="var(--color-black)" fillOpacity=".45" />
      <ellipse cx={f.rest.x} cy={f.rest.y + DRONE_AT.feet * f.rest.s} rx={80 * f.rest.s} ry={7 * f.rest.s} fill="var(--color-black)" fillOpacity=".45" />
      {/* The hose is wound in while the drone stands beside the trailer, and off the reel while it flies. */}
      <g className={s.wound}>
        <Trailer {...f.trailer} plain={f.w < 600} />
      </g>
      <g className={s.paid}>
        <Trailer {...f.trailer} plain={f.w < 600} load="out" />
      </g>
    </Drawing>
  );
}

/** The drone that washes the array, placed by PanelArrayStage. */
export function ArrayDrone() {
  const { width, height } = DRONE_AT;
  return (
    <Drawing ground="night" viewBox={`${-width / 2 - 8} -56 ${width + 16} ${height + 24}`}>
      <Drone />
    </Drawing>
  );
}
