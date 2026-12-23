"use client";

import type { CSSProperties, ReactNode } from "react";
import type { Stat } from "@/content/stats";
import { Drawing, House } from "@/components/drawings/kit";
import s from "./FigureDrawings.module.css";

// The cited figures, drawn exactly. Each picture counts its panes, roofs or panels from the figure's own text
// (src/content/stats.ts), so a drawing cannot say anything but its figure, and neither can its text alternative.

type XY = readonly [x: number, y: number];

/** The numbers in a figure as its source prints them: "4–7%" is 4 and 7. */
const numbers = (value: string) => (value.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
const r1 = (v: number) => +v.toFixed(1);
const poly = (pts: readonly XY[]) => `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}z`;
const at = (i: number) => ({ "--i": i }) as CSSProperties;

/** 0 to n - 1 in a fixed shuffled order (the same on every render). */
function shuffled(n: number, seed: number) {
  let a = seed;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const list = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Diagonal lines across a panel, drawn through `map` from the unit square: a panel only partly dulled. */
function hatch(map: (u: number, v: number) => XY, aspect: number, lines = 6) {
  let d = "";
  for (let n = 1; n <= lines; n++) {
    const k = ((n - 0.5) * (aspect + 1)) / lines;
    const [ax, ay] = k <= aspect ? map(k / aspect, 0) : map(1, k - aspect);
    const [bx, by] = k <= 1 ? map(0, k) : map((k - 1) / aspect, 1);
    d += `M${r1(ax)} ${r1(ay)}L${r1(bx)} ${r1(by)}`;
  }
  return d;
}

const Svg = ({ children, box = "0 0 480 272", fit = "xMidYMax meet" }: { children: ReactNode; box?: string; fit?: string }) => (
  <svg viewBox={box} preserveAspectRatio={fit} fill="none" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
    {children}
  </svg>
);

/** A block of 1,000 windows at night, 40 across and 25 floors up, as 500 homes of two windows each. */
function renting(value: string) {
  const [cols, rows] = [40, 25];
  const lit = Math.round((numbers(value)[0] * cols * rows) / 100);
  const [x0, y0, px, py] = [20, 38, 11, 9];
  const homes = shuffled((cols * rows) / 2, 11).slice(0, Math.ceil(lit / 2));
  // Twelve groups, so the lights can come on a few at a time.
  const groups = Array.from({ length: 12 }, (_, g) =>
    homes
      .filter((_, i) => i % 12 === g)
      .map((h) => {
        const single = lit % 2 === 1 && h === homes[homes.length - 1];
        return `M${x0 + 1.5 + (h % (cols / 2)) * 2 * px} ${y0 + 3 + Math.floor(h / (cols / 2)) * py}h${single ? 8 : 19}`;
      })
      .join(""),
  );
  const pane = { strokeWidth: 6, strokeDasharray: "8 3" };
  return {
    alt: `A block of ${(cols * rows).toLocaleString("en-AU")} windows at night, ${lit} of them lit.`,
    art: (
      <>
        <div className={s.city} />
        <Svg>
          <path d="M66 38V22h46v16M330 38V14h30v24M345 14V-8" className={s.roof} />
          <path d="M14 272V34h452v238z" className={s.wall} />
          <path d={Array.from({ length: rows }, (_, r) => `M${x0 + 1.5} ${y0 + 3 + r * py}h${cols * px - 3}`).join("")} className={s.dark} {...pane} />
          {groups.map((d, i) => (
            <path key={i} d={d} className={s.lit} data-tint={i % 3} style={at(i)} {...pane} />
          ))}
          <path d="M14 34h452" className={s.edge} />
        </Svg>
      </>
    ),
  };
}

/** Three houses in a street, one with panels on its roof. */
function rooftop(value: string) {
  const [one, all] = numbers(value);
  return {
    alt: `${["One house", "Two houses", "Three houses", "Four houses"][all - 1]} in a street, ${["one", "two", "three"][one - 1]} with solar panels on its roof.`,
    art: (
      <>
        <div className={s.day} />
        <Drawing viewBox="0 0 480 272" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 size-full overflow-visible">
          <circle cx="72" cy="66" r="30" className={s.sun} />
          <House x={398} y={150} scale={0.72} panel={() => "off"} className={s.bare} />
          <House x={272} y={204} scale={0.86} className={s.solar} />
          <House x={150} y={266} scale={1} panel={() => "off"} className={s.bare} />
        </Drawing>
      </>
    ),
  };
}

/** One hundred panels from above, ten by ten: the first dulled, the next hatched for the figure's range. */
function world(value: string) {
  const [low, high] = numbers(value);
  const [x0, y0, px, py, w, h] = [20, 22, 44, 24, 41, 21];
  const cell = (i: number): XY => [x0 + 1.5 + (i % 10) * px, y0 + 1.5 + Math.floor(i / 10) * py];
  const order = [61, 72, 63, 84, 75, 86, 77];
  const rect = ([x, y]: XY) => `M${x} ${y}h${w}v${h}h${-w}z`;
  return {
    alt: `One hundred solar panels: ${low} dulled by dust, and ${high - low} more part dulled, for the range.`,
    art: (
      <Svg>
        <path d={Array.from({ length: 100 }, (_, i) => rect(cell(i))).join("")} className={s.panel} />
        <path d={Array.from({ length: 10 }, (_, r) => `M${x0 + 1.5} ${y0 + 12 + r * py}h437`).join("")} strokeDasharray="41 3" className={s.cells} />
        <path d={Array.from({ length: 30 }, (_, c) => `M${r1(x0 + 1.5 + Math.floor(c / 3) * px + ((c % 3) + 1) * (w / 4))} ${y0 + 1.5}v237`).join("")} strokeDasharray="21 3" className={s.cells} />
        <path d="M150 23.5h70L120 260.5H50zM242 23.5h22L164 260.5h-22z" className={s.glint} />
        {order.slice(0, low).map((c, i) => (
          <path key={c} d={rect(cell(c))} className={s.dust} style={at(i)} />
        ))}
        {order.slice(low, high).map((c, i) => {
          const [x, y] = cell(c);
          return (
            <g key={c} className={s.part} style={at(low + i)}>
              <path d={hatch((u, v) => [x + u * w, y + v * h], w / h)} />
            </g>
          );
        })}
      </Svg>
    ),
  };
}

/** A solar farm of one hundred panels, five rows of twenty running away from the viewer. */
function farm(value: string) {
  const [low, high] = numbers(value);
  const [rows, cols] = [5, 20];
  const rad = Math.PI / 180;
  const cam = { h: 10, pitch: 14 * rad, yaw: 18 * rad, f: 420, cx: 262, cy: 60, z: 26 };
  const project = (x: number, y: number, z: number): XY => {
    const up = (y - cam.h) * Math.cos(cam.pitch) + z * Math.sin(cam.pitch);
    const away = z * Math.cos(cam.pitch) - (y - cam.h) * Math.sin(cam.pitch);
    return [cam.cx + (cam.f * x) / away, cam.cy + cam.f * Math.tan(cam.pitch) - (cam.f * up) / away];
  };
  // A point on a row's face: `a` panels along it, `v` from its foot (0) to its top edge (1).
  const face = (r: number, a: number, v: number): XY => {
    const along = (a - cols / 2) * 1.5;
    const back = r * 6 + v * 3.4;
    return project(Math.cos(cam.yaw) * along - Math.sin(cam.yaw) * back, 0.8 + v * 1.7, cam.z + Math.sin(cam.yaw) * along + Math.cos(cam.yaw) * back);
  };
  const quad = (r: number, c: number, v0 = 0, v1 = 1) => poly([face(r, c + 0.05, v0), face(r, c + 0.95, v0), face(r, c + 0.95, v1), face(r, c + 0.05, v1)]);
  const dusty = [3, 9, 25, 32, 38, 47, 66, 74, 13];
  return {
    alt: `A solar farm of one hundred panels: ${low} dulled by dust, and ${high - low} more part dulled, for the range.`,
    art: (
      <>
        <div className={s.noon} />
        <Svg>
          {Array.from({ length: rows }, (_, i) => rows - 1 - i).map((r) => (
            <g key={r}>
              <path d={Array.from({ length: cols }, (_, c) => quad(r, c)).join("")} className={s.row} style={{ "--far": r } as CSSProperties} />
            </g>
          ))}
          {dusty.slice(0, low).map((n, i) => (
            <path key={n} d={quad(Math.floor(n / cols), n % cols)} className={s.dust} data-light="" style={at(i)} />
          ))}
          {dusty.slice(low, high).map((n, i) => (
            <g key={n} className={s.part} data-light="" style={at(low + i)}>
              <path d={hatch((u, v) => face(Math.floor(n / cols), (n % cols) + 0.05 + u * 0.9, 1 - v), 0.5)} />
            </g>
          ))}
        </Svg>
      </>
    ),
  };
}

/** A plain axis from 0 to 5 with the figure's stretch lit. */
function range(value: string) {
  const [low, high] = numbers(value);
  const [x0, step, foot, top] = [28, 84.8, 226, 40];
  return {
    alt: `A scale from 0 to ${high} billion euros, the stretch from ${low} to ${high} lit.`,
    art: (
      <Svg>
        <path d={`M${x0} ${foot}V${top}h${r1(low * step)}V${foot}z`} className={s.track} />
        <path d={`M${r1(x0 + low * step)} ${foot}V${top}h${r1((high - low) * step)}V${foot}z`} className={s.stretch} />
        <path d={`M${x0} ${foot}h${step * 5}`} className={s.axis} />
        <path d={Array.from({ length: 6 }, (_, i) => `M${r1(x0 + i * step)} ${foot}v8`).join("")} className={s.axis} />
      </Svg>
    ),
  };
}

const drawings: Record<string, (value: string) => { alt: string; art: ReactNode }> = {
  "abs-renting": renting,
  "cer-rooftop": rooftop,
  "iea-soiling": world,
  "unsw-soiling": farm,
  "joule-soiling": range,
};

/** A cited figure as a picture, filling its positioned parent, with a text alternative that says what it shows. */
export function FigureDrawing({ stat }: { stat: Stat }) {
  const { alt, art } = drawings[stat.id](stat.value);
  return (
    <div role="img" aria-label={alt} className="absolute inset-0">
      {art}
    </div>
  );
}
