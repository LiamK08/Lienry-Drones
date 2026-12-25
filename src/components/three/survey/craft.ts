import { BoxGeometry, BufferAttribute, BufferGeometry, CircleGeometry, CylinderGeometry, Euler, Matrix4, Quaternion, SphereGeometry, Vector3 } from "three";
import type { P3 } from "./shapes";

/** The drone at its true size, a little under two metres across its blades: one small mesh, and its four discs. */
const ARMS = [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const;
const DARK = [0.03, 0.032, 0.036] as const;
const SHELL = [0.62, 0.63, 0.63] as const;
const LEVEL = [[0, 0.12, 0.1], [0, 0.2, -1.02]] as const;

/** `lance`: where the boom that carries the nozzle starts and ends, x, y and z; level and out in front for a wall, down toward a panel. */
export function buildCraft([from, to]: readonly [P3, P3] = LEVEL): { body: BufferGeometry; blades: BufferGeometry } {
  const position: number[] = [];
  const normal: number[] = [];
  const ink: number[] = [];
  const add = (g: BufferGeometry, colour: readonly [number, number, number], at: Matrix4) => {
    const flat = g.index ? g.toNonIndexed() : g;
    flat.applyMatrix4(at);
    position.push(...flat.attributes.position.array);
    normal.push(...flat.attributes.normal.array);
    for (let i = 0; i < flat.attributes.position.count; i++) ink.push(...colour);
    flat.dispose();
    g.dispose();
  };
  const move = (x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, turn = new Euler()) => new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(turn), new Vector3(sx, sy, sz));
  /** A tube from one place to another. */
  const tube = (a: Vector3, b: Vector3, r: number, colour: readonly [number, number, number]) => {
    const way = b.clone().sub(a);
    const turn = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), way.clone().normalize());
    add(new CylinderGeometry(r, r, way.length(), 8), colour, new Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), turn, new Vector3(1, 1, 1)));
  };
  add(new BoxGeometry(0.4, 0.13, 0.62), SHELL, move(0, 0, 0));
  add(new SphereGeometry(0.5, 18, 10), SHELL, move(0, 0.055, 0.02, 0.4, 0.2, 0.62));
  add(new BoxGeometry(0.28, 0.12, 0.46), DARK, move(0, -0.11, 0.03));
  add(new CylinderGeometry(0.062, 0.062, 0.09, 16), DARK, move(0, -0.13, -0.27));
  for (const [sx, sz] of ARMS) {
    tube(new Vector3(sx * 0.15, 0.01, sz * 0.2), new Vector3(sx * 0.6, 0.06, sz * 0.54), 0.024, DARK);
    add(new CylinderGeometry(0.052, 0.058, 0.1, 12), DARK, move(sx * 0.6, 0.09, sz * 0.54));
    tube(new Vector3(sx * 0.16, -0.05, sz * 0.18), new Vector3(sx * 0.29, -0.4, sz * 0.22), 0.013, DARK);
  }
  for (const s of [-1, 1]) tube(new Vector3(s * 0.29, -0.4, -0.38), new Vector3(s * 0.29, -0.4, 0.38), 0.016, DARK);
  // The boom that carries the nozzle, out in front of the blades.
  tube(new Vector3(...from), new Vector3(...to), 0.017, SHELL);
  add(new BoxGeometry(0.2, 0.035, 0.05), DARK, move(to[0], to[1], to[2] - 0.02));
  const body = new BufferGeometry();
  body.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  body.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  body.setAttribute("aInk", new BufferAttribute(new Float32Array(ink), 3));
  return { body, blades: new CircleGeometry(1, 40).rotateX(-Math.PI / 2) };
}
/** Where each disc of blades turns, and how far it reaches. */
export const DISCS = ARMS.map(([sx, sz]) => [sx * 0.6, 0.15, sz * 0.54] as const);
export const REACH = 0.36;
