// The way each drone flies over /company's towers: out of its dock on the roof, down the inner edge step by step,
// and down onto the low roof at the foot. Worked out from where the towers stand on the page, so one rule serves
// every width.

export type Block = {
  side: 0 | 1;
  /** `foot` is the low part the towers share, `tall` the faces beside the words. */
  kind: "foot" | "tall";
  /** The block the drone lands on. */
  land: boolean;
  /** Its edge nearer the words, and the other one. */
  inner: number;
  outer: number;
  top: number;
};

/** The drone's centre at a moment, how much of its full size it has, and how it leans (degrees). */
export type Pose = { x: number; y: number; size: number; lean: number };

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ease = (t: number) => t * t * (3 - 2 * t);

/** Lift-off, and how long the flight takes from there (seconds). The right-hand drone leaves a moment later. */
const LEAVES = [0.35, 0.6] as const;
const FLIES = 4.5;
/** Parked in the dock's bay the drone is this much of its size: it grows as it comes out towards the reader. */
const PARKED = 0.3;

export type Flight = ReturnType<typeof createFlight>;

export function createFlight({ side, blocks, dock, half, feet, words }: {
  side: 0 | 1;
  blocks: readonly Block[];
  /** Where the drone sits in its dock. */
  dock: readonly [x: number, y: number];
  /** Half the drone's width, and how far its feet stand below its centre. */
  half: number;
  feet: number;
  /** The words' own edge on this side: the drone never comes nearer to it than a few pixels. */
  words: number;
}) {
  const inward = side ? -1 : 1;
  const own = blocks.filter((b) => b.side === side);
  const tall = own.filter((b) => b.kind === "tall").sort((a, b) => a.top - b.top);
  const land = own.find((b) => b.land) ?? own[own.length - 1];
  // Beside the glass, in the clear, wherever the words leave room for it; over the glass where they do not.
  const beside = (edge: number) => {
    const free = edge + inward * half * 0.12;
    const near = words - inward * (half + 10);
    return side ? Math.max(free, near) : Math.min(free, near);
  };

  let path: [number, number][] = [
    [dock[0], dock[1]],
    [dock[0] + inward * half * 0.15, dock[1] - half * 0.72],
  ];
  tall.forEach((b, i) => {
    const x = beside(b.inner);
    const next = tall[i + 1]?.top ?? land.top;
    path.push([x, b.top - half * 0.28]);
    if (next - b.top > half * 1.4) path.push([x, next - half * 0.62]);
  });
  const down = (land.inner + land.outer) / 2;
  path.push([down, land.top - feet - half * 0.34], [down, land.top - feet]);
  // Corners cut four times over: an easy curve through the same turns.
  for (let n = 0; n < 4; n++) {
    const cut: [number, number][] = [path[0]];
    for (let i = 0; i < path.length - 1; i++) {
      const [a, b] = path[i];
      const [c, d] = path[i + 1];
      cut.push([a * 0.75 + c * 0.25, b * 0.75 + d * 0.25], [a * 0.25 + c * 0.75, b * 0.25 + d * 0.75]);
    }
    cut.push(path[path.length - 1]);
    path = cut;
  }
  const run = [0];
  for (let i = 1; i < path.length; i++) run.push(run[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const total = run[run.length - 1];

  const point = (share: number): [number, number] => {
    const want = clamp(share) * total;
    let i = 1;
    while (i < run.length - 1 && run[i] < want) i++;
    const k = clamp((want - run[i - 1]) / (run[i] - run[i - 1] || 1));
    return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * k, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * k];
  };
  // An even pace, eased in over the first tenth and out over the last sixth.
  const IN = 0.1;
  const OUT = 0.16;
  const pace = 1 / (1 - IN / 2 - OUT / 2);
  const share = (u: number) => {
    const v = clamp(u);
    if (v < IN) return (pace * v * v) / (2 * IN);
    if (v > 1 - OUT) return 1 - (pace * (1 - v) ** 2) / (2 * OUT);
    return pace * (v - IN / 2);
  };

  const leaves = LEAVES[side];
  return {
    lands: leaves + FLIES,
    pose(t: number): Pose {
      const u = (t - leaves) / FLIES;
      const [x, y] = point(share(u));
      const [bx] = point(share(u - 0.012));
      const [ax] = point(share(u + 0.012));
      return { x, y, size: PARKED + (1 - PARKED) * ease(clamp(u / 0.17)), lean: clamp((ax - bx) * 0.5, -9, 9) };
    },
    /** Its place through the wash, for the glass to be washed by. */
    fixes: Array.from({ length: 80 }, (_, i) => {
      const t = leaves + (FLIES * (i + 4)) / 83;
      return [t, ...point(share((t - leaves) / FLIES))] as const;
    }),
  };
}
