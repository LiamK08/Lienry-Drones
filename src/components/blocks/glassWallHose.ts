// What the closing panel's wall (GlassWall.tsx) and its run (WashRun.tsx) share: the picture's box, the point
// every line along the wall meets at, the far corner's distance from it, where the drone ends, and where its hose
// comes from: our trailer, parked at the wall's foot.
export const WALL = { w: 1200, h: 448, vp: [480, 170], corner: 200, drone: { x: 868, y: 296, scale: 1.12 }, trailer: { x: 706, y: 440, scale: 0.95, facing: "left" }, reach: 606 } as const;

/** Where the hose leaves the trailer's reel, and the drone's fitting: the kit's `reelAt` and `hoseAt` for the two above. */
const REEL = [706 + 52.5 * 0.95, 440 - 61 * 0.95] as const;
const FITTING = [868 - 38 * 1.12, 296 + 21 * 1.12] as const;

/** The hose to the drone, when the drone is `k` of the way out from the vanishing point: from the trailer it climbs to
 *  the far corner, and hangs in a slack bow between the two as the drone comes near. */
export function hoseLine(k: number) {
  const x = WALL.vp[0] + (FITTING[0] - WALL.vp[0]) * k;
  const y = WALL.vp[1] + (FITTING[1] - WALL.vp[1]) * k;
  const f = (v: number) => v.toFixed(1);
  const [rx, ry] = REEL;
  const near = k * k;
  return `M${f(rx)} ${f(ry)}C${f(rx + 8 * near)} ${f(ry - 110 + 178 * near)} ${f(x + 4 * near)} ${f(y + 70 + 55 * near)} ${f(x)} ${f(y)}`;
}
