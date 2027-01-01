import { hoseAt, reelAt } from "@/components/drawings/kit";

// The plan of the fit check's drawing (Building.tsx, and useFlight, which flies the drone over it). Units are the
// drawing's own, 568 by 600, one a pixel at 1440. The tower stands in an architect's oblique view: its front is
// true to shape and its side runs back to the right, so the roof shows, and there is open ground in front of it for our trailer.

export const VIEW = { w: 568, h: 600 };
/** The ground at the tower's front. */
export const G = 532;
export const FLOORS = 8;
export const ROW = 41;
export const GAP = 4;
/** The front: its left, its roof, its width and how many panes across; then how far the side runs back. */
export const F = { x: 106, y: 168, w: 174, cols: 6 };
export const S = { dx: 88, dy: -34, cols: 4 };
export const X = F.x + F.w;
export const LOBBY = F.y + FLOORS * ROW;

/** Our trailer stands on the ground in front; the drone flies beside the side; the sun is low behind it. */
export const TRAILER = { x: 172, y: 588, scale: 0.92, facing: "left" } as const;
export const DRONE = { x: 463, y: 262, scale: 0.64 };
export const SUN = { x: 482, y: 98 };

type Place = { x: number; y: number; scale: number };

/** The hose: off the trailer's reel, along the ground to the corner, and up to the drone's fitting in one easy bow. */
export function hoseTo(d: Place) {
  const [hx, hy] = hoseAt(d);
  const [ax, ay] = reelAt(TRAILER);
  const reach = hx - ax;
  const low = 604;
  const n = (v: number) => v.toFixed(1);
  // Close to the trailer it only sags; the higher the drone, the straighter it hangs.
  const far = Math.min(1, Math.abs(reach) / 160);
  return `M${n(ax)} ${n(ay)}C${n(ax + reach * 0.4 * far)} ${n(ay + (low - ay) * (0.5 + 0.7 * far))} ${n(hx + 14 * far)} ${n(hy + Math.max(26, (low - hy) * 0.86))} ${n(hx)} ${n(hy)}`;
}

/** A pane at column `c` of a face: from the front's left edge round the corner to the side's far one. */
const ACROSS = F.cols + S.cols;
/** The three runs a floor is washed in, from the drone's side round to the front's far edge. */
export const BAY = [
  [F.cols, ACROSS],
  [F.cols / 2, F.cols],
  [0, F.cols / 2],
] as const;

/** The outlines of the panes on floors `from` to `to`, in one path; `cols` takes a run of them (BAY). */
export function panesPath(from: number, to: number, cols: readonly [number, number] = [0, ACROSS]) {
  const d: string[] = [];
  const cw = F.w / F.cols;
  const sw = S.dx / S.cols;
  const k = S.dy / S.dx;
  const g = GAP / 2;
  const n = (v: number) => +v.toFixed(1);
  for (let r = from; r < to; r++) {
    const y = F.y + r * ROW;
    for (let c = cols[0]; c < cols[1]; c++) {
      if (c < F.cols) d.push(`M${n(F.x + c * cw + g)} ${y + g}h${n(cw - GAP)}v${ROW - GAP}h${n(GAP - cw)}z`);
      else {
        const a = (c - F.cols) * sw + g;
        const b = (c - F.cols + 1) * sw - g;
        d.push(`M${n(X + a)} ${n(y + g + a * k)}L${n(X + b)} ${n(y + g + b * k)}V${n(y + ROW - g + b * k)}L${n(X + a)} ${n(y + ROW - g + a * k)}z`);
      }
    }
  }
  return d.join("");
}
