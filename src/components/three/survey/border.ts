import { clamp } from "./ease";
import { areaOf, type P2 } from "./shapes";

/** The border as it draws itself: its sides one after another, with their lengths and the area so far. */
const DRAW: [number, number] = [0.2, 1.9];

export type Outline = { /** The side being drawn. */ side: number; /** How much of it is drawn. */ part: number; pen: P2; area: number; around: number; done: boolean };
export type Border = ReturnType<typeof makeBorder>;

export function makeBorder(ring: readonly P2[]) {
  const sides = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length];
    return { a, b, length: Math.hypot(b[0] - a[0], b[1] - a[1]) };
  });
  const around = sides.reduce((s, side) => s + side.length, 0);
  // The pen spends a little time on every side, so the short ones are seen too.
  const each = sides.map((s) => s.length + 7);
  const all = each.reduce((a, b) => a + b, 0);
  let at: number = DRAW[0];
  const runs = each.map((e) => {
    const run: [number, number] = [at, at + (e / all) * (DRAW[1] - DRAW[0])];
    at = run[1];
    return run;
  });
  const area = Math.round(areaOf(ring) / 10) * 10;
  return {
    ring, sides, around, area, runs,
    at(o: number): Outline {
      const done = o >= DRAW[1];
      let side = runs.findIndex((r) => o < r[1]);
      if (side < 0) side = sides.length - 1;
      const part = done ? 1 : clamp((o - runs[side][0]) / (runs[side][1] - runs[side][0]));
      const { a, b } = sides[side];
      const pen: P2 = [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part];
      const drawn = [...ring.slice(0, side + 1), pen];
      return { side, part, pen, area: done ? area : drawn.length > 2 ? areaOf(drawn) : 0, around: sides.slice(0, side).reduce((s, x) => s + x.length, 0) + sides[side].length * part, done };
    },
  };
}
