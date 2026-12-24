// What the closing panel's wall (GlassWall.tsx) and its run (WashRun.tsx) share: the picture's box, the point
// every line along the wall meets at, the far corner's distance from it, where the drone ends, and where its hose
// comes from: the dock on the roof, or, on the homes page, the trailer parked at the wall's foot.
export const WALL = { w: 1200, h: 448, vp: [480, 170], corner: 200, drone: { x: 868, y: 296, scale: 1.12 }, trailer: { x: 706, y: 440, scale: 0.95, facing: "left" }, reach: 606 } as const;
export type HoseFrom = "roof" | "trailer";

const ROOF = [752, 92] as const;
/** Where the hose leaves the trailer's reel, and the drone's fitting: the kit's `reelAt` and `hoseAt` for the two above. */
const REEL = [706 + 52.5 * 0.95, 440 - 61 * 0.95] as const;
const FITTING = [868 - 38 * 1.12, 296 + 21 * 1.12] as const;

/** The hose to the drone, when the drone is `k` of the way out from the vanishing point. From the dock it comes over
 *  the parapet and hangs in a longer bow the nearer the drone comes; from the trailer it climbs to the far corner, and
 *  hangs in a slack bow between the two as the drone comes near. */
export function hoseLine(k: number, from: HoseFrom = "roof") {
  const x = WALL.vp[0] + (FITTING[0] - WALL.vp[0]) * k;
  const y = WALL.vp[1] + (FITTING[1] - WALL.vp[1]) * k;
  const f = (v: number) => v.toFixed(1);
  if (from === "trailer") {
    const [rx, ry] = REEL;
    const near = k * k;
    return `M${f(rx)} ${f(ry)}C${f(rx + 8 * near)} ${f(ry - 110 + 178 * near)} ${f(x + 4 * near)} ${f(y + 70 + 55 * near)} ${f(x)} ${f(y)}`;
  }
  const [rx, ry] = ROOF;
  return `M${rx} ${ry}C${f(rx - 26 - 30 * k)} ${f(ry + 40 + 190 * k)} ${f(x - 34 * k)} ${f(y + 130 * k)} ${f(x)} ${f(y)}`;
}
