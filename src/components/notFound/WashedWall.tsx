import type { CSSProperties } from "react";
import { Drone, DRONE_AT, Drawing } from "@/components/drawings/kit";
import styles from "./WashedWall.module.css";

// The 404's picture: a wall of dusty glass in which the drone has washed the number. Everything is in the
// wall's own units (a pane is 36 by 48), so the flight and the panes it clears share one set of figures.

const COLS = 47;
const ROWS = 11;
const PITCH = { x: 41, y: 53 };
const PANE = { w: 36, h: 48 };
const FOUR = ["#...#", "#...#", "#...#", "#####", "....#", "....#", "....#"];
const NOUGHT = ["#####", "#...#", "#...#", "#...#", "#...#", "#...#", "#####"];
/** The number's own box in the wall, in panes: three digits five wide with a pane between them, seven rows. */
const NUMBER = { col: 15, row: 2, cols: 17, rows: 7 };

const washed = (r: number, c: number) => {
  const row = r - NUMBER.row;
  const col = c - NUMBER.col;
  if (row < 0 || row >= NUMBER.rows || col < 0 || col >= NUMBER.cols || col % 6 === 5) return false;
  return [FOUR, NOUGHT, FOUR][Math.floor(col / 6)][row][col % 6] === "#";
};

const SCALE = 0.76;
const REACH = 34;
const nozzle = { x: -DRONE_AT.nozzle[0] * SCALE, y: DRONE_AT.nozzle[1] * SCALE };
/** How far ahead of the drone's middle the water lands. */
const AHEAD = nozzle.x + REACH * SCALE;

/** The flight, in seconds: four passes, two rows at a time, right to left and back, then up to where it rests. */
const START = 0.35;
const PASS = 0.88;
const TURN = 0.14;
const LEFT = NUMBER.col * PITCH.x - 10;
const RIGHT = (NUMBER.col + NUMBER.cols) * PITCH.x + 5;
const PASSES = [0, 2, 4, 6].map((row, i) => ({
  rows: [row, row + 1],
  leftward: i % 2 === 0,
  y: (NUMBER.row + row + (row === 6 ? 0.5 : 1)) * PITCH.y - nozzle.y,
  from: START + i * (PASS + TURN),
}));
const REST = { x: (NUMBER.col + 14) * PITCH.x, y: 48 };
const END = PASSES[3].from + PASS + 0.55;
/** Where the drone's middle is as a pass begins and ends: the water starts at one edge and stops at the other. */
const span = (leftward: boolean) => (leftward ? [RIGHT + AHEAD, LEFT + AHEAD] : [LEFT - AHEAD, RIGHT - AHEAD]);

const at = (t: number) => `${((t / END) * 100).toFixed(2)}%`;
const place = (x: number, y: number) => `transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
const FLIGHT = [
  `0%{${place(span(true)[0] + 520, PASSES[0].y - 60)}}`,
  ...PASSES.map((p) => {
    const [a, b] = span(p.leftward);
    return `${at(p.from)}{${place(a, p.y)}}${at(p.from + PASS)}{${place(b, p.y)};animation-timing-function:ease-in-out}`;
  }),
  `100%{${place(REST.x, REST.y)}}`,
].join("");
// It turns to face each pass, and faces left again once it rests.
const FACING = [
  "0%{transform:none}",
  ...PASSES.slice(1).map((p, i) => {
    const was = PASSES[i].leftward ? "none" : "scaleX(-1)";
    const now = p.leftward ? "none" : "scaleX(-1)";
    return `${at(p.from - TURN)}{transform:${was}}${at(p.from)}{transform:${now}}`;
  }),
  `${at(PASSES[3].from + PASS)}{transform:scaleX(-1)}${at(PASSES[3].from + PASS + 0.2)}{transform:none}100%{transform:none}`,
].join("");
const WATER = `0%,${at(START - 0.05)}{opacity:0}${at(START)},${at(PASSES[3].from + PASS)}{opacity:1}${at(PASSES[3].from + PASS + 0.06)},100%{opacity:0}`;

/** When the water reaches a pane of the number, in seconds. */
const reached = (r: number, c: number) => {
  const p = PASSES[Math.floor((r - NUMBER.row) / 2)];
  const [a, b] = span(p.leftward);
  const x = (c + 0.5) * PITCH.x;
  const share = p.leftward ? (a - AHEAD - x) / (a - b) : (x - AHEAD - a) / (b - a);
  return p.from + Math.min(1, Math.max(0, share)) * PASS;
};

const CSS = `@media (prefers-reduced-motion:no-preference){@keyframes wall-flight{${FLIGHT}}@keyframes wall-facing{${FACING}}@keyframes wall-water{${WATER}}@keyframes wall-pane{from{fill-opacity:.1}}[data-wall-flight]{animation:wall-flight ${END.toFixed(2)}s linear both}[data-wall-facing]{animation:wall-facing ${END.toFixed(2)}s linear both}[data-wall-water]{animation:wall-water ${END.toFixed(2)}s linear both}[data-wall-pane]{animation:wall-pane .22s ease-out both;animation-delay:var(--at)}}`;

/** Dust, a little different from pane to pane, the same on every visit. */
const dust = (r: number, c: number) => 0.07 + (((r * 7 + c * 13 + ((r * c) % 5) * 3) % 9) / 9) * 0.1;

export function WashedWall() {
  return (
    <div className={styles.wall} aria-hidden="true">
      <style>{CSS}</style>
      <Drawing ground="accent" viewBox={`0 0 ${COLS * PITCH.x - 5} ${ROWS * PITCH.y - 5}`}>
        <defs>
          <linearGradient id="wall-sky" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0.1" stopColor="var(--color-accent-hover)" />
            <stop offset="0.45" stopColor="var(--color-accent)" />
            <stop offset="0.72" stopColor="var(--color-accent-on-night)" />
            <stop offset="1" stopColor="var(--color-water)" />
          </linearGradient>
          <linearGradient id="wall-spray" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="var(--color-white)" stopOpacity="0.75" />
            <stop offset="1" stopColor="var(--color-white)" stopOpacity="0.12" />
          </linearGradient>
          {/* A clean pane: white glass with the sky low in it. */}
          <linearGradient id="wall-clean" x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0.35" stopColor="var(--color-white)" />
            <stop offset="1" stopColor="var(--color-sky)" />
          </linearGradient>
        </defs>
        <rect width={COLS * PITCH.x} height={ROWS * PITCH.y} fill="url(#wall-sky)" />
        {Array.from({ length: ROWS }, (_, r) =>
          Array.from({ length: COLS }, (_, c) => {
            const clean = washed(r, c);
            return (
              <rect
                key={`${r}-${c}`}
                x={c * PITCH.x}
                y={r * PITCH.y}
                width={PANE.w}
                height={PANE.h}
                rx="1.5"
                data-wall-pane={clean ? "" : undefined}
                className={clean ? styles.clean : styles.pane}
                style={{ [clean ? "--at" : "--dust"]: clean ? `${reached(r, c).toFixed(2)}s` : dust(r, c).toFixed(3) } as CSSProperties}
              />
            );
          }),
        )}
        <g data-wall-flight="" className={styles.rotor} style={{ transform: `translate(${REST.x}px, ${REST.y}px)` }}>
          <path d="M6 14c4 30 60 40 66 2 4-26 2-90 2-700" stroke="var(--d-line)" strokeWidth="2.5" />
          <g data-wall-facing="">
            <Drone scale={SCALE} />
            <g data-wall-water="" style={{ opacity: 0 }}>
              <path d={`M${-nozzle.x} ${nozzle.y}l-58-46q-10 46 0 92z`} fill="url(#wall-spray)" />
              <Drone scale={SCALE} spray reach={REACH} />
            </g>
          </g>
        </g>
      </Drawing>
    </div>
  );
}
