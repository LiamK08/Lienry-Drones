// The height tool's picture as numbers (/commercial, HeightTower): one apartment block at 14.4 units a metre, washed from
// the roof down, two passes a floor. `sceneAt` turns a height and a moment of the wash into the attributes each
// moving part of the drawing takes, so the server's still and the client's frames come from one place.

export const VIEW = { w: 640, h: 820 } as const;
export const GROUND = 760;
export const UNIT = 14.4;
export const RULER = 392;
/** The front face from L to C, and the side face from C back to S, its far edge a tenth lower. */
export const FACE = { l: 30, c: 270, s: 344, fall: 0.1 } as const;
export const PARAPET = 9;

export const MIN = 6;
export const MAX = 45;
/** How high the drone washes from our trailer. */
export const LIMIT = 30;
export const STOREY = 3;
export const START = 18;

export const storeysOf = (m: number) => Math.round(m / STOREY);
export const passesOf = (m: number) => storeysOf(m) * 2;

const SCALE = 0.56;
/** How far ahead of the drone's middle the water lands, and the two ends of its sweep that this gives. */
const REACH = 90;
const ENDS = [FACE.l + REACH, FACE.c - REACH] as const;
/** Our trailer on the street in front of the block, and its reel. */
export const TRAILER = { x: 296, y: 808, scale: 0.84, facing: "left" } as const;
const REEL = [TRAILER.x + 52.5 * TRAILER.scale, TRAILER.y - 61 * TRAILER.scale] as const;

const n = (v: number) => Math.round(v * 100) / 100;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
export const yAt = (m: number) => GROUND - m * UNIT;

/** Where the drone is, measured from the roof line down, which way it faces (1 right, -1 left, turning
 *  between) and how far it leans into its travel. */
export type Pose = { x: number; y: number; face: number; lean: number };

const passHeight = (m: number) => (m * UNIT - PARAPET) / passesOf(m);

/** The drone at `pass` passes down a building of `m` metres: it turns at the end of each, drops half a floor
 *  and works back, right to left on the even ones. */
export function washPose(m: number, pass: number): Pose {
  const i = Math.floor(pass);
  const t = pass - i;
  const dir = i % 2 ? 1 : -1;
  const from = dir > 0 ? ENDS[0] : ENDS[1];
  const run = clamp((t - 0.16) / 0.84);
  const h = passHeight(m);
  return {
    x: from + (ENDS[1] - ENDS[0]) * dir * smooth(run),
    // Its rotors stay under the roof line on the first floor, and its skids off the street on the last.
    y: Math.min(Math.max(15, PARAPET + h * (i - 0.5 + smooth(clamp(t / 0.4))) - 31 * SCALE), m * UNIT - 62 * SCALE - 5),
    face: dir * -Math.cos(Math.PI * smooth(clamp(t / 0.46))),
    lean: dir * 5 * Math.sin(Math.PI * run),
  };
}

export type Scene = {
  /** The height drawn, in metres. */
  m: number;
  /** Passes done, from the roof. */
  pass: number;
  pose: Pose;
  /** 0 to 1: how much of the wash shows, the water running, and the building past the limit. */
  clean: number;
  water: number;
  over: number;
  /** Seconds, for the water that runs down the glass and through the hose. */
  time: number;
  /** The light that crosses the finished glass, 0 to 1. */
  glint: number;
};

const quad = (top: number, bottom: number) => {
  const { l, c, s, fall } = FACE;
  const far = (y: number) => GROUND - (GROUND - y) * (1 - fall);
  return `M${l} ${n(top)}H${c}L${s} ${n(far(top))}V${n(far(bottom))}L${c} ${n(bottom)}H${l}Z`;
};

export type Attrs = Record<string, string | number>;

export function sceneAt({ m, pass, pose, clean, water, over, time, glint }: Scene) {
  const roof = yAt(m);
  const line = yAt(LIMIT);
  const top = Math.max(roof, line);
  const total = passesOf(m);
  const h = passHeight(m);
  const i = Math.min(Math.floor(pass), total);
  const { l, c } = FACE;
  const dx = pose.x;
  const dy = roof + pose.y;
  const front = clamp(dx + pose.face * REACH, l, c);
  const dir = i % 2 ? 1 : -1;
  const doneTo = roof + PARAPET + i * h;
  const passTo = i < total ? doneTo + h : GROUND;
  const row = i < total ? (dir > 0 ? `M${l} ${n(doneTo)}H${n(front)}V${n(passTo)}H${l}Z` : `M${c} ${n(doneTo)}H${n(front)}V${n(passTo)}H${c}Z`) : "";
  // Nose on, it is still a third as wide as from its side.
  const flip = Math.sign(pose.face || 1) * Math.max(0.36, Math.abs(pose.face));

  // The hose: up from the trailer's reel and hanging to the belly, bowed by the travel.
  const hx = dx - 38 * SCALE * pose.face;
  const hy = dy + 15 * SCALE;
  const [rx, ry] = REEL;
  const drop = Math.max(24, ry - hy);
  const bow = pose.lean * 3.4;
  const hose = `M${n(rx)} ${n(ry)}C${n(rx)} ${n(ry - drop * 0.46)} ${n(hx - bow)} ${n(hy + drop * 0.62)} ${n(hx)} ${n(hy)}`;

  return {
    base: { d: quad(top, GROUND) },
    past: { d: over > 0 && roof < line ? quad(roof, line) : "M0 0" },
    washed: { d: `M${l} ${n(roof)}H${c}V${n(doneTo)}H${l}Z${row}` },
    clean: { opacity: n(clean) },
    sheen: { transform: `translate(0 ${n(passTo)})`, opacity: n(water) },
    runs: { transform: `translate(0 ${n(doneTo + h * 0.5)})`, opacity: n(water) },
    runsIn: { d: dir > 0 ? `M${l} 0H${n(front)}V160H${l}Z` : `M${n(front)} 0H${c}V160H${n(front)}Z` },
    drops: { strokeDashoffset: n(-(time * 74) % 46) },
    glint: { transform: `translate(${n(-260 + glint * 760)} ${n(roof)})` },
    edge: { d: quad(top, GROUND) },
    corner: { d: `M${c} ${n(top)}V${GROUND}` },
    pastEdge: { d: over > 0 && roof < line ? `${quad(roof, line)}M${c} ${n(roof)}V${n(line)}` : "M0 0" },
    cap: { transform: `translate(0 ${n(roof)})` },
    capSide: { d: `M${c + 3} ${n(roof - 1)}L${FACE.s + 2} ${n(GROUND - (GROUND - roof) * (1 - FACE.fall) - 1)}v${PARAPET - 1}L${c + 3} ${n(roof + PARAPET)}Z` },
    level: { transform: `translate(0 ${n(roof)})` },
    measure: { d: `M${RULER} ${GROUND}V${n(top)}` },
    measurePast: { d: roof < line ? `M${RULER} ${line}V${n(roof)}` : "M0 0" },
    hoseCase: { d: hose },
    hose: { d: hose },
    hoseWater: { d: hose, strokeDashoffset: n(-(time * 60) % 26), opacity: n(water) },
    shade: { transform: `translate(${n(dx + 12)} ${n(dy + 24)}) scale(1.25 .6)` },
    light: { transform: `translate(${n(dx + pose.face * 61)} ${n(dy + 14)})`, opacity: n(0.35 + water * 0.65) },
    drone: { transform: `translate(${n(dx)} ${n(dy)}) rotate(${n(pose.lean)}) scale(${n(-flip * SCALE)} ${SCALE})` },
    spray: { opacity: n(water) },
    splash: { transform: `translate(${n(front)} ${n(dy + 15)})`, opacity: n(water * (0.75 + 0.25 * Math.sin(time * 19))) },
  } satisfies Record<string, Attrs>;
}

export type Part = keyof ReturnType<typeof sceneAt>;

/** The drone holding at the limit, on a building past it. */
export const holdPose = (m: number, time: number): Pose => ({ x: 150, y: (m - LIMIT) * UNIT + 48 + Math.sin(time * 1.6) * 2.5, face: -1, lean: 0 });

/** The picture as the server draws it: part of the way down. */
export const STILL: Scene = { m: START, pass: 5.62, pose: washPose(START, 5.62), clean: 1, water: 1, over: 0, time: 0.3, glint: 0 };
