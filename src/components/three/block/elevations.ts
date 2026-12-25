import { BANDS, CELL, KEEP_OUT, TOP, bandOf, scoreAt } from "./dirt";
import { GROUND, WALLS, type Side } from "./plan";
import { FLOORS, G0, OUTLINE, STOREY } from "./site";

/** The four sides laid out one beside the other, as someone standing before each sees it, all to one scale. */
const GAP = 4;
const SPAN = ([0, 1, 2, 3] as const).map((side) => {
  const list = OUTLINE.map((p) => p[side % 2]);
  return { side: side as Side, from: Math.min(...list), to: Math.max(...list), /** The north and the east run the other way. */ turned: side < 2 };
});
const WIDE = SPAN.reduce((s, { from, to }) => s + to - from, 0) + GAP * 3;
/** How much of the row each side takes, for the names under them. */
export const SHARES = SPAN.map(({ from, to }) => (to - from) / WIDE);

/** The debris map of each side, drawn flat: every cell in its band's colour, the windows paler, the balconies hatched. */
export function drawMap(into: HTMLCanvasElement) {
  const g = into.getContext("2d")!;
  const k = Math.min(into.width / WIDE, into.height / (TOP - G0 + 0.6));
  const foot = into.height - 0.3 * k;
  g.fillStyle = "#fbfcfc";
  g.fillRect(0, 0, into.width, into.height);
  let left = (into.width - WIDE * k) / 2;
  for (const { side, from, to, turned } of SPAN) {
    const x = (along: number) => left + (turned ? to - along : along - from) * k;
    const box = (a: number, b: number, y0: number, y1: number) => {
      const [p, q] = [Math.min(x(a), x(b)), Math.max(x(a), x(b))];
      g.fillRect(p, foot - (y1 - G0) * k, q - p, (y1 - y0) * k);
    };
    for (let along = from; along < to; along += CELL) {
      const end = Math.min(to, along + CELL);
      for (let y = G0; y < TOP; y += CELL) {
        g.fillStyle = BANDS[bandOf(scoreAt(side, (along + end) / 2, y + CELL / 2))].ink;
        box(along, end, y, Math.min(TOP, y + CELL));
      }
    }
    g.fillStyle = "rgb(251 252 252 / 0.34)";
    for (let floor = 0; floor < FLOORS; floor++) for (const w of floor ? WALLS : GROUND) if (w.side === side && !w.in) for (const o of w.open) box(o.from, o.to, G0 + floor * STOREY + o.sill, G0 + floor * STOREY + o.head);
    for (const area of KEEP_OUT) {
      if (area.side !== side) continue;
      const [a, b] = [Math.min(x(area.from), x(area.to)), Math.max(x(area.from), x(area.to))];
      const [top, low] = [foot - FLOORS * STOREY * k, foot];
      g.save();
      g.beginPath();
      g.rect(a, top, b - a, low - top);
      g.clip();
      g.fillStyle = "#eceff1";
      g.fillRect(a, top, b - a, low - top);
      g.strokeStyle = "rgb(200 82 82 / 0.75)";
      g.lineWidth = Math.max(1, 0.12 * k);
      g.beginPath();
      for (let d = a - (low - top); d < b; d += 1.1 * k) {
        g.moveTo(d, low);
        g.lineTo(d + (low - top), top);
      }
      g.stroke();
      g.restore();
    }
    g.fillStyle = "rgb(27 36 43 / 0.5)";
    for (let floor = 1; floor <= FLOORS; floor++) g.fillRect(left, foot - floor * STOREY * k, (to - from) * k, Math.max(0.75, 0.05 * k));
    left += (to - from + GAP) * k;
  }
}
