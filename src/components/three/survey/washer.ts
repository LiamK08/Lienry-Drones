import { BufferAttribute, DataTexture, DoubleSide, Group, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, RGBAFormat, ShaderMaterial, Vector3, Vector4 } from "three";
import { DISCS, REACH, buildCraft } from "./craft";
import { smooth } from "./ease";
import type { Leafage } from "./leaves";
import * as glsl from "./light";
import { once, type Bit, type End } from "./lines";
import type { Flying, Frame, Kit, Moment } from "./place";
import type { P3 } from "./shapes";
import { SPRAY } from "./spray";

const value = <T>(v: T) => ({ value: v });

/** Where the water lands: the two ends of the strip under it, and how much of it runs. */
export type Water = { a: P3; b: P3; on: number };
export type Work = {
  /** When it leaves for its work and is home again, in the clean's own seconds. */
  away: readonly [number, number];
  /** The boom that carries the nozzle, from its start to its end; level and out in front where nothing is said. */
  lance?: readonly [P3, P3];
  /** The nozzle, out in front of the drone and over its middle. */
  nozzle: readonly [number, number];
  /** How many places the hose is drawn through. */
  hose: number;
  /** How thick it is drawn, in pixels: its dark edge and the hose in it. */
  thick?: [number, number];
  /** How far the water arches on its way. */
  arch?: number;
  /** The scene's light, and the clean's clock. */
  light: string;
  uC: { value: number };
};

/** The drone at its true size, a ring that keeps it in sight while it scans, its hose and its water. */
export function makeWasher({ sun, add, shape, line }: Kit, { away: AWAY, lance, nozzle, hose: many, thick = [4, 1.75], arch = 0.3, light, uC }: Work) {
  const craft = new Group();
  const { body: hull, blades } = buildCraft(lance);
  const seen = value(0);
  const turn = value(0);
  const spin = value(0);
  const frame = new Mesh(hull, new ShaderMaterial({ side: DoubleSide, transparent: true, uniforms: { ...sun, uOn: seen }, vertexShader: glsl.craftVertex, fragmentShader: glsl.craftFragment(light) }));
  frame.renderOrder = 9;
  const air = new ShaderMaterial({ side: DoubleSide, transparent: true, depthWrite: false, uniforms: { uOn: seen, uTurn: turn, uSpin: spin }, vertexShader: glsl.bladeVertex, fragmentShader: glsl.bladeFragment });
  const discs = DISCS.map(([x, y, z]) => {
    const disc = new Mesh(blades, air);
    disc.position.set(x, y, z);
    disc.scale.setScalar(REACH);
    disc.renderOrder = 10;
    return disc;
  });
  for (const part of [frame, ...discs]) part.frustumCulled = false;
  craft.add(frame, ...discs);
  add(craft, 9);
  const halo = { uAt: value(new Vector3()), uSize: value(1), uOn: value(0) };
  const ring = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: halo, vertexShader: glsl.ringVertex, fragmentShader: glsl.ringFragment }));
  add(ring, 11);

  // The hose: a pale line on a dark one, so it reads on brick, on grass and on sky.
  const none = (): End => [0, 0, 0, 0];
  const pieces = () => Array.from({ length: many - 1 }, (): Bit => ({ a: none(), b: none(), run: [0, 0], long: [0, 0] }));
  const [sheath, hose] = [line(pieces(), "#12222e", thick[0], 7), line(pieces(), "#a9cfe8", thick[1], 8)];
  const water = { uOn: value(0), uC, uFrom: value(new Vector3()), uA: value(new Vector3()), uB: value(new Vector3()), uOff: value(new Vector3()), uPart: value(new Vector3(0, 1, 0)), uArch: value(arch) };
  const RAYS = 20;
  const net = (rows: number[], sheet = 0) => rows.slice(1).flatMap((_, j) => Array.from({ length: RAYS }, (__, i) => [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]].flatMap(([x, y]) => [x / RAYS, rows[y], sheet])).flat());
  const wet = (rows: number[], sheets: number[], vertexShader: string, fragmentShader: string) => new Mesh(shape({ position: [new Float32Array(sheets.flatMap((sheet) => net(rows, sheet))), 3] }), new ShaderMaterial({ side: DoubleSide, transparent: true, depthWrite: false, uniforms: water, vertexShader, fragmentShader }));
  const fan = wet([0, 0.25, 0.5, 0.75, 1], [-1, 0, 1], glsl.fanVertex, glsl.fanFragment);
  const mist = wet([-1, 0, 1], [0, 1], glsl.mistVertex, glsl.mistFragment);
  add(mist, 8);
  add(fan, 9);
  /** Where it is, for its shadow on what it washes, and whether it is at work. */
  const at = new Vector4();

  return {
    at,
    /** `flow`: the water as it lands, nothing while the drone moves on. `way`: the hose's places, and `shown` how much of it is seen. `off`: out of the washed face, straight back at the drone where nothing is said; `part`: the way the water spreads along it; `roll`: how far it leans to its side. */
    fly(m: Moment, { k, px, dpr, eye }: Frame, { x, y, z, heading }: Flying & { y: number }, { flow, way, shown = 1, off, part, roll = 0 }: { flow: () => Water | null; shown?: number; way: (tail: P3) => P3[]; off?: P3; part?: P3; roll?: number }) {
      const near = smooth(m.scan, -0.35, 0.05);
      seen.value = near * smooth(k, 0.12, 0.4);
      craft.visible = seen.value > 0.004;
      craft.position.set(x, y, z);
      const away = m.clean > AWAY[0] && m.clean < AWAY[1];
      // It leans into its way while it flies.
      const lean = 0.13 * smooth(m.scan, 0.7, 1.4) * (1 - smooth(m.scan, 7.6, 8.4));
      craft.rotation.set(-lean, -heading, -roll, "YXZ");
      turn.value = (away ? m.clean : m.scan) * 41;
      spin.value = away ? smooth(m.clean, AWAY[0], AWAY[0] + 0.3) * (1 - smooth(m.clean, AWAY[1] - 0.25, AWAY[1])) : smooth(m.scan, 0.1, 0.45) * (1 - smooth(m.scan, 9.1, 9.5));
      at.set(x, y, z, away ? 1 : 0);

      halo.uAt.value.set(x, y, z);
      halo.uSize.value = (eye.position.distanceTo(craft.position) * 13 * dpr) / px;
      halo.uOn.value = m.lines ? 0.9 * smooth(k, 0.2, 0.5) * (1 - smooth(m.scan, 7.9, 8.6)) : 0;
      ring.visible = halo.uOn.value > 0;

      const on = m.lines && away ? 1 : 0;
      hose.on = sheath.on = on * shown * smooth(m.clean, AWAY[0], AWAY[0] + 0.2) * (1 - smooth(m.clean, AWAY[1] - 0.2, AWAY[1]));
      const [nx, nz] = [Math.sin(heading), -Math.cos(heading)];
      if (on) {
        const run = way([x - nx * 0.3, y - 0.12, z - nz * 0.3]);
        for (let i = 1; i < run.length; i++) {
          const [a, b] = [run[i - 1], run[i]].map((p): End => [p[0], p[1], p[2], 0]);
          hose.put(i - 1, a, b);
          sheath.put(i - 1, a, b);
        }
        hose.changed();
        sheath.changed();
      }
      const now = on ? flow() : null;
      fan.visible = mist.visible = now !== null;
      if (!now) return;
      water.uOn.value = now.on;
      water.uFrom.value.set(x + nx * nozzle[0], y + nozzle[1], z + nz * nozzle[0]);
      water.uA.value.set(...now.a);
      water.uB.value.set(...now.b);
      if (off) water.uOff.value.set(...off);
      else water.uOff.value.set(-nx, 0, -nz);
      if (part) water.uPart.value.set(...part);
    },
  };
}

/** The leaves that open as the points settle, and the picture they are cut from. */
export function makeLeafage({ glsl: shared3, shared, photo, sun, shape }: Kit, leaves: Leafage, drawn: Uint8Array, light: string) {
  const picture = new DataTexture(drawn as Uint8Array<ArrayBuffer>, SPRAY, SPRAY, RGBAFormat);
  picture.generateMipmaps = true;
  picture.minFilter = LinearMipmapLinearFilter;
  picture.magFilter = LinearFilter;
  picture.needsUpdate = true;
  const g = shape({ position: [leaves.position, 3], aCorner: [leaves.corner, 3], aOut: [leaves.out, 3], aSpray: [leaves.spray, 4], aSeen: [leaves.seen, 1] });
  g.setIndex(once(new BufferAttribute(leaves.index, 1)));
  const mesh = new Mesh(g, new ShaderMaterial({ side: DoubleSide, alphaToCoverage: true, uniforms: { ...shared, ...sun, ...photo, uSpray: value(picture) }, vertexShader: glsl.sprayVertex(shared3), fragmentShader: glsl.sprayFragment(light) }));
  return { mesh, dispose: () => picture.dispose() };
}
