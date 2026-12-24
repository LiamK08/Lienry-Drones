import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, Group, Matrix4, Mesh, Quaternion, RingGeometry, ShaderMaterial, SphereGeometry, TorusGeometry, Vector3 } from "three";
import { bodyFragment, bodyVertex, rotorFragment, rotorVertex } from "./shaders";
import { premultiplied } from "./blend";

type Tone = readonly [r: number, g: number, b: number, glow: number];
const HULL: Tone = [0.93, 0.955, 0.975, 0];
const DARK: Tone = [0.36, 0.44, 0.52, 0];
const LIGHT: Tone = [0.612, 0.792, 0.933, 1];

/** Where the spray leaves the lance, and where the tether meets the belly, in the drone's own frame (nose along +z). */
export const NOZZLE = new Vector3(0, -0.22, 1.24);
export const PORT = new Vector3(0, -0.12, -0.2);

/**
 * The drone in the outline of the owner's drone, built from primitives: a white hull over a dark belly, four
 * arms and motors, two A-frame legs on skids, and the spray lance with its lit ring. One mesh for the
 * body, one for the four rotor discs.
 */
export function buildDrone(): { group: Group; body: ShaderMaterial; rotor: ShaderMaterial } {
  const position: number[] = [];
  const normal: number[] = [];
  const tone: number[] = [];
  const add = (geometry: BufferGeometry, m: Matrix4, t: Tone) => {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.applyMatrix4(m);
    const p = g.getAttribute("position");
    const n = g.getAttribute("normal");
    for (let i = 0; i < p.count; i++) {
      position.push(p.getX(i), p.getY(i), p.getZ(i));
      normal.push(n.getX(i), n.getY(i), n.getZ(i));
      tone.push(...t);
    }
    g.dispose();
    geometry.dispose();
  };
  const move = (x: number, y: number, z: number) => new Matrix4().makeTranslation(x, y, z);
  const up = new Vector3(0, 1, 0);
  const rod = (a: readonly [number, number, number], b: readonly [number, number, number], r: number, t: Tone) => {
    const from = new Vector3(...a);
    const to = new Vector3(...b);
    const q = new Quaternion().setFromUnitVectors(up, to.clone().sub(from).normalize());
    add(new CylinderGeometry(r, r, from.distanceTo(to), 10), new Matrix4().compose(from.lerp(to, 0.5), q, new Vector3(1, 1, 1)), t);
  };
  // The hull and the belly: one form, narrower at the nose, its underside flattened.
  const shell = (lift: number, sx: number, sy: number, sz: number, foot: number, t: Tone) => {
    const g = new SphereGeometry(1, 40, 26);
    const p = g.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i);
      const pinch = 1 - 0.2 * z;
      p.setXYZ(i, p.getX(i) * sx * pinch, Math.max(foot, p.getY(i) * sy * (1 - 0.12 * z)), z * sz);
    }
    g.computeVertexNormals();
    add(g, move(0, lift, 0), t);
  };
  shell(0.03, 0.33, 0.22, 0.66, -0.02, HULL);
  shell(0, 0.315, 0.13, 0.63, -0.12, DARK);
  add(new TorusGeometry(0.325, 0.009, 8, 64), new Matrix4().compose(new Vector3(0, 0.018, 0), new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2), new Vector3(1, 2.02, 1)), LIGHT);
  add(new CylinderGeometry(0.07, 0.08, 0.06, 24), move(0, 0.25, -0.24), DARK);
  add(new CylinderGeometry(0.085, 0.085, 0.022, 24), move(0, 0.285, -0.24), HULL);
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      rod([x * 0.2, 0.03, z * 0.3], [x * 0.84, 0.05, z * 0.68], 0.026, DARK);
      add(new CylinderGeometry(0.07, 0.075, 0.1, 20), move(x * 0.84, 0.08, z * 0.68), HULL);
      add(new CylinderGeometry(0.05, 0.05, 0.035, 20), move(x * 0.84, 0.145, z * 0.68), DARK);
      rod([x * 0.17, -0.09, z * 0.2], [x * 0.38, -0.56, z * 0.3], 0.017, DARK);
      add(new BoxGeometry(0.055, 0.05, 0.12), move(x * 0.38, -0.565, z * 0.46), HULL);
    }
    rod([x * 0.38, -0.56, -0.44], [x * 0.38, -0.56, 0.44], 0.02, DARK);
  }
  // The lance: its joint under the nose, the arm and the ring round the nozzle.
  add(new BoxGeometry(0.13, 0.12, 0.17), move(0, -0.17, 0.4), HULL);
  rod([0, -0.19, 0.44], [0, -0.22, 1.12], 0.027, DARK);
  add(new TorusGeometry(0.1, 0.022, 10, 32), move(0, -0.22, 1.15), LIGHT);
  rod([0, -0.22, 1.06], [0, -0.22, 1.24], 0.055, DARK);

  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  g.setAttribute("aTone", new BufferAttribute(new Float32Array(tone), 4));
  const body = new ShaderMaterial({ ...premultiplied, depthWrite: true, uniforms: { uOn: { value: 1 } }, vertexShader: bodyVertex, fragmentShader: bodyFragment });
  const rotor = new ShaderMaterial({ ...premultiplied, side: 2, uniforms: { uOn: { value: 1 }, uSpin: { value: 0 } }, vertexShader: rotorVertex, fragmentShader: rotorFragment });
  const group = new Group();
  const frame = new Mesh(g, body);
  frame.frustumCulled = false;
  group.add(frame);
  const ring = new RingGeometry(0.02, 0.46, 48, 1);
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const m = new Mesh(ring, rotor);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x * 0.84, 0.17, z * 0.68);
      m.frustumCulled = false;
      group.add(m);
    }
  }
  return { group, body, rotor };
}
