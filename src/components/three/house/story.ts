import { LAPS, lapsAt } from "./flight";
import { clamp } from "./ease";
import { BLOCK, type P2 } from "./site";

export * from "./steps";

/* ---- Outline ---- */

export const SIDES = BLOCK.map((a, i) => {
  const b = BLOCK[(i + 1) % BLOCK.length];
  return { a, b, length: Math.hypot(b[0] - a[0], b[1] - a[1]) };
});
export const AROUND = SIDES.reduce((s, side) => s + side.length, 0);
const DRAW: [number, number] = [0.2, 1.95];
/** The pen spends a little time on every side, so the short ones are seen too. */
const RUNS = (() => {
  const each = SIDES.map((s) => s.length + 7);
  const all = each.reduce((a, b) => a + b, 0);
  let at: number = DRAW[0];
  return each.map((e) => {
    const run: [number, number] = [at, at + (e / all) * (DRAW[1] - DRAW[0])];
    at = run[1];
    return run;
  });
})();
export const sideRun = (i: number) => RUNS[i];

const ring = (points: readonly P2[]) => Math.abs(points.reduce((s, [x, z], i) => s + x * points[(i + 1) % points.length][1] - points[(i + 1) % points.length][0] * z, 0) / 2);
export const BLOCK_AREA = Math.round(ring(BLOCK) / 10) * 10;

export type Outline = { /** The side being drawn. */ side: number; /** How much of it is drawn. */ part: number; pen: P2; area: number; around: number; done: boolean };
export function outlineAt(o: number): Outline {
  const done = o >= DRAW[1];
  let side = RUNS.findIndex((r) => o < r[1]);
  if (side < 0) side = SIDES.length - 1;
  const part = done ? 1 : clamp((o - RUNS[side][0]) / (RUNS[side][1] - RUNS[side][0]));
  const { a, b } = SIDES[side];
  const pen: P2 = [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part];
  const drawn = [...BLOCK.slice(0, side + 1), pen];
  return { side, part, pen, area: done ? BLOCK_AREA : drawn.length > 2 ? ring(drawn) : 0, around: SIDES.slice(0, side).reduce((s, x) => s + x.length, 0) + SIDES[side].length * part, done };
}

/* ---- Scan ---- */

/** Points found so far, as the panel counts them. */
export const POINTS = 1_284_600;
export const pointsAt = (t: number) => Math.round(POINTS * clamp(lapsAt(t) / LAPS) ** 0.92);
