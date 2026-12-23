// What the closing panel's wall (GlassWall.tsx) and its run (WashRun.tsx) share: the picture's box, the point
// every line along the wall meets at, the far corner's distance from it, and where the drone ends.
export const WALL = { w: 1200, h: 448, vp: [480, 170], corner: 200, drone: { x: 868, y: 296, scale: 1.12 }, reach: 606 } as const;

const ROOF = [752, 92] as const;
const FITTING = [868 - 38 * 1.12, 296 + 21 * 1.12] as const;

/** The hose from the dock over the parapet to the drone, when the drone is `k` of the way out from the vanishing
 *  point: it hangs in a longer bow the nearer the drone comes. */
export function hoseLine(k: number) {
  const x = WALL.vp[0] + (FITTING[0] - WALL.vp[0]) * k;
  const y = WALL.vp[1] + (FITTING[1] - WALL.vp[1]) * k;
  const [rx, ry] = ROOF;
  const f = (v: number) => v.toFixed(1);
  return `M${rx} ${ry}C${f(rx - 26 - 30 * k)} ${f(ry + 40 + 190 * k)} ${f(x - 34 * k)} ${f(y + 130 * k)} ${f(x)} ${f(y)}`;
}
