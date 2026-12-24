import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, Matrix4, Quaternion, TorusGeometry, Vector3 } from "three";

// Our trailer as a model, for the scan story and the software's scenes: the kit's drawing
// (components/drawings/kit.tsx) at 0.02 metres a unit, about 3.2 metres from tail to coupling. It is built from
// primitives and merged into one geometry a finish, so each scene can dress it in its own materials.
// The frame: the ground at y 0, the tow bar along +x, the reel at the tail end (-x).

/** What a part is finished in: the white bodywork, dark parts, bare metal, the accent, and the hose. */
export type TrailerFinish = "shell" | "dark" | "metal" | "light";

/** The reel's middle, and the radius of the hose wound on it. */
export const REEL_AT = new Vector3(-0.76, 1.24, 0);
export const COIL_R = 0.36;
/** Where the hose leaves the reel: the top of the wound hose, between the flanges. */
export const HOSE_FROM = new Vector3(REEL_AT.x, REEL_AT.y + COIL_R - 0.03, 0);

type P = readonly [x: number, y: number, z: number];

/** Merges baked parts into one geometry of positions and normals. */
function merge(parts: BufferGeometry[]): BufferGeometry {
  const flat = parts.map((g) => {
    const f = g.index ? g.toNonIndexed() : g;
    if (f !== g) g.dispose();
    return f;
  });
  const count = flat.reduce((n, g) => n + g.getAttribute("position").count, 0);
  const position = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  let at = 0;
  for (const g of flat) {
    position.set(g.getAttribute("position").array, at);
    normal.set(g.getAttribute("normal").array, at);
    at += g.getAttribute("position").count * 3;
    g.dispose();
  }
  const out = new BufferGeometry();
  out.setAttribute("position", new BufferAttribute(position, 3));
  out.setAttribute("normal", new BufferAttribute(normal, 3));
  return out;
}

const UP = new Vector3(0, 1, 0);
const ONE = new Vector3(1, 1, 1);
/** A cylinder's axis laid across the trailer (z). */
const ACROSS = new Quaternion().setFromUnitVectors(UP, new Vector3(0, 0, 1));

/** The trailer: one geometry a finish, and the wound hose about its own axis, so it can turn and thin as the hose runs out. */
export function buildTrailer(): { parts: Record<TrailerFinish, BufferGeometry>; coil: BufferGeometry } {
  const lists: Record<TrailerFinish, BufferGeometry[]> = { shell: [], dark: [], metal: [], light: [] };
  const box = (t: TrailerFinish, [x, y, z]: P, [w, h, d]: P) => {
    lists[t].push(new BoxGeometry(w, h, d).applyMatrix4(new Matrix4().makeTranslation(x, y, z)));
  };
  const rod = (t: TrailerFinish, a: P, b: P, r: number) => {
    const from = new Vector3(...a);
    const to = new Vector3(...b);
    const q = new Quaternion().setFromUnitVectors(UP, to.clone().sub(from).normalize());
    lists[t].push(new CylinderGeometry(r, r, from.distanceTo(to), 10).applyMatrix4(new Matrix4().compose(from.lerp(to, 0.5), q, ONE)));
  };
  /** A disc standing on its edge along the trailer, `d` thick. */
  const disc = (t: TrailerFinish, [x, y, z]: P, r: number, d: number, sides = 36) => {
    lists[t].push(new CylinderGeometry(r, r, d, sides).applyMatrix4(new Matrix4().compose(new Vector3(x, y, z), ACROSS, ONE)));
  };

  // The flat bed: the body between its side boards, a dark line along them, the chassis under it and the tail lights.
  box("shell", [0, 0.57, 0], [2.48, 0.32, 1.44]);
  box("dark", [0, 0.655, 0], [2.49, 0.018, 1.45]);
  box("dark", [0, 0.375, 0], [2.36, 0.07, 0.9]);
  box("dark", [0, 0.735, 0], [2.3, 0.015, 1.28]);
  for (const z of [-0.6, 0.6]) box("light", [-1.245, 0.52, z], [0.02, 0.12, 0.14]);

  // Two wheels, each with its hub and its guard.
  for (const s of [-1, 1]) {
    disc("dark", [0.04, 0.27, s * 0.84], 0.27, 0.19);
    disc("shell", [0.04, 0.27, s * 0.935], 0.15, 0.02);
    disc("dark", [0.04, 0.27, s * 0.95], 0.045, 0.02, 16);
    const guard = new CylinderGeometry(0.37, 0.37, 0.24, 28, 1, false, -Math.PI / 2, Math.PI);
    // The half circle's flat side down: turned so its round side is up once the axis lies across.
    guard.applyMatrix4(new Matrix4().makeRotationY(Math.PI)).applyMatrix4(new Matrix4().compose(new Vector3(0.04, 0.42, s * 0.84), ACROSS, ONE));
    lists.metal.push(guard);
  }

  // The tow bar, its coupling and the jockey wheel.
  for (const s of [-1, 1]) rod("metal", [1.2, 0.46, s * 0.46], [1.86, 0.44, 0], 0.035);
  box("dark", [1.92, 0.44, 0], [0.22, 0.13, 0.13]);
  rod("metal", [1.58, 0.12, 0.12], [1.58, 0.7, 0.12], 0.026);
  disc("dark", [1.58, 0.09, 0.12], 0.09, 0.06, 20);

  // The reel's stand, flanges and hub; the wound hose is its own geometry.
  for (const s of [-1, 1]) {
    for (const x of [-0.27, 0.27]) rod("metal", [REEL_AT.x + x, 0.74, s * 0.53], [REEL_AT.x, REEL_AT.y, s * 0.53], 0.03);
    disc("shell", [REEL_AT.x, REEL_AT.y, s * 0.45], 0.46, 0.035);
    disc("dark", [REEL_AT.x, REEL_AT.y, s * 0.475], 0.15, 0.03, 24);
    disc("light", [REEL_AT.x, REEL_AT.y, s * 0.495], 0.06, 0.03, 16);
  }

  // The frame, with the pump and the battery box under it.
  for (const z of [-0.62, 0.62]) {
    for (const x of [-0.2, 1.16]) rod("metal", [x, 0.72, z], [x, 1.44, z], 0.028);
    rod("metal", [-0.3, 1.44, z], [1.26, 1.44, z], 0.032);
  }
  for (const x of [-0.2, 1.16]) rod("metal", [x, 1.44, -0.62], [x, 1.44, 0.62], 0.028);
  box("shell", [0.27, 1.01, 0], [0.66, 0.54, 0.86]);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) box("dark", [0.13, 0.86 + i * 0.09, s * 0.432], [0.24, 0.024, 0.012]);
    disc("dark", [0.44, 1.08, s * 0.434], 0.105, 0.016, 24);
    disc("light", [0.44, 1.08, s * 0.441], 0.05, 0.016, 16);
  }
  box("dark", [0.88, 0.91, 0], [0.38, 0.34, 0.76]);
  box("dark", [0.88, 1.13, 0], [0.18, 0.03, 0.4]);
  for (const z of [-0.18, 0.18]) box("dark", [0.88, 1.1, z], [0.04, 0.06, 0.03]);
  for (const s of [-1, 1]) for (const x of [-0.09, 0, 0.09]) box("light", [0.88 + x, 0.91, s * 0.382], [0.035, 0.16, 0.012]);

  const wound: BufferGeometry[] = [new CylinderGeometry(COIL_R - 0.03, COIL_R - 0.03, 0.86, 36).applyMatrix4(new Matrix4().makeRotationFromQuaternion(ACROSS))];
  const turns = 9;
  for (let i = 0; i < turns; i++) wound.push(new TorusGeometry(COIL_R - 0.03, 0.045, 8, 40).applyMatrix4(new Matrix4().makeTranslation(0, 0, ((i + 0.5) / turns - 0.5) * 0.85)));
  return { parts: { shell: merge(lists.shell), dark: merge(lists.dark), metal: merge(lists.metal), light: merge(lists.light) }, coil: merge(wound) };
}

/** The height the hose lies at on the ground. */
const LIE = 0.06;

/**
 * The hose between the reel and what holds its other end, as the four points of a cubic: it hangs almost
 * straight down from the drone and flattens as it nears the trailer, as a hose does under its own weight,
 * and where it would hang below the ground it lies on it (see `hoseAt`).
 */
export function hangHose(from: Vector3, to: Vector3, out: Vector3[]): void {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const rise = Math.max(0, to.y - from.y);
  const run = Math.hypot(dx, dz);
  out[0].copy(from);
  out[1].set(from.x + dx * 0.42, from.y + rise * 0.1 - Math.max(0, run * 0.2 - rise), from.z + dz * 0.42);
  out[2].set(to.x - dx * 0.1, to.y - Math.max(rise * 0.5, run * 0.25), to.z - dz * 0.1);
  out[3].copy(to);
}

/** A point of the hanging hose, 0 at the reel and 1 at the drone, never under the ground. */
export function hoseAt(p: Vector3[], t: number, out: Vector3): Vector3 {
  const u = 1 - t;
  out.copy(p[0]).multiplyScalar(u * u * u).addScaledVector(p[1], 3 * u * u * t).addScaledVector(p[2], 3 * u * t * t).addScaledVector(p[3], t * t * t);
  out.y = Math.max(out.y, LIE);
  return out;
}
