// The way each drone flies over /company's street: up from beside its trailer on the street and out towards the reader, then
// along the near glass to where it holds. Worked out from the street itself, so one rule serves every width.
import type { Street, Words } from "./canyon";
import type { Fix } from "./streetPainter";

/** The drone's centre, its scale and its lean (degrees). */
export type Pose = { x: number; y: number; scale: number; lean: number };

type Stop = readonly [out: number, y: number, size: number];

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ease = (t: number) => t * t * (3 - 2 * t);

/** Lift-off, and how long the flight takes from there (seconds). The right-hand drone leaves a moment later. */
const LEAVES = [0.3, 0.65] as const;
const FLIES = 4.2;

export function createFlight(street: Street, words: Words, s: 0 | 1) {
  const { w, h, trailers, size } = street;
  const side = s ? 1 : -1;
  const cx = w / 2;
  const [dx, dy] = trailers[s];
  const beside = cx - words.half > 190;
  // The left-hand drone comes right down the street to the reader; the right-hand one holds further up it.
  const full = beside ? clamp(w / 1440, 0.72, 1.35) * (s ? 0.64 : 0.9) : clamp((w / 390) ** 0.7, 0.9, 1.75) * (s ? 0.36 : 0.46);
  // Never nearer to the words than the drone's own half width and a little air.
  const near = beside ? words.half + 158 * full + 14 : 0;
  const d = Math.abs(dx - cx);
  const out = (v: number) => Math.max(near, v);
  // Beside its trailer, on the street, and where it holds: well up the glass.
  const foot = dy - 62 * 0.36 * full;
  const above = beside ? h * 0.46 : h * 0.66;
  const stops: Stop[] = beside
    ? s
      ? [[d - 96 * size, foot, 0.36], [d - 60 * size, dy - 190 * size, 0.5], [out(d + 10), h * 0.34, 0.8], [out(d + 60), h * 0.12, 1], [out(d + 90), above + h * 0.05, 1], [out(d + 46), above, 1]]
      : [[d - 96 * size, foot, 0.36], [d - 60 * size, dy - 190 * size, 0.5], [out(d + 20), h * 0.13, 0.62], [out(d + 40), h * 0.22, 0.7], [out(d + 50), h * 0.42, 0.86], [Math.min(d + 4, words.half * 1.46), h * 0.6, 1]]
    : s
      ? [[d - 90 * size, foot, 0.36], [d - 40 * size, dy - 150 * size, 0.6], [cx * 0.6, above - 4, 0.9], [cx * 0.72, above + 8, 1], [cx * 0.62, above, 1]]
      : [[d - 90 * size, foot, 0.36], [d - 40 * size, dy - 150 * size, 0.6], [cx * 0.6, h * 0.5, 0.9], [cx * 0.7, h * 0.6, 1], [cx * 0.56, h * 0.7, 1]];

  // Corners cut four times over: an easy curve through the same turns.
  let path: Stop[] = stops;
  for (let n = 0; n < 4; n++) {
    const cut: Stop[] = [path[0]];
    for (let i = 0; i < path.length - 1; i++) {
      const [a, b] = [path[i], path[i + 1]];
      const at = (k: number): Stop => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
      cut.push(at(0.25), at(0.75));
    }
    cut.push(path[path.length - 1]);
    path = cut;
  }
  const run = [0];
  for (let i = 1; i < path.length; i++) run.push(run[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]) + 4);
  const total = run[run.length - 1];
  const place = (share: number): Stop => {
    const want = clamp(share) * total;
    let i = 1;
    while (i < run.length - 1 && run[i] < want) i++;
    const k = clamp((want - run[i - 1]) / (run[i] - run[i - 1] || 1));
    const [a, b] = [path[i - 1], path[i]];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  };
  const share = (u: number) => ease(clamp(u)) * 0.45 + clamp(u) * 0.55;

  const leaves = LEAVES[s];
  const pose = (t: number): Pose => {
    const u = (t - leaves) / FLIES;
    const [o, y, size] = place(share(u));
    const [o0] = place(share(u - 0.015));
    const [o1] = place(share(u + 0.015));
    return { x: cx + side * o, y, scale: full * size, lean: clamp((o1 - o0) * side * 0.7, -10, 10) };
  };
  return {
    leaves,
    lands: leaves + FLIES,
    pose,
    /** How hard the water runs: on once it is out over the street, off as it comes to hold. */
    water: (t: number) => clamp((t - leaves - 0.45) / 0.3) * clamp((leaves + FLIES + 0.25 - t) / 0.4),
    /** Where its water lands through the flight, for the glass to be washed by. */
    fixes: Array.from({ length: 60 }, (_, i): Fix => {
      const t = leaves + 0.55 + ((FLIES - 0.5) * i) / 59;
      const p = pose(t);
      return [t, p.x + side * 150 * p.scale, p.y + 34 * p.scale];
    }),
  };
}

export type Flight = ReturnType<typeof createFlight>;
