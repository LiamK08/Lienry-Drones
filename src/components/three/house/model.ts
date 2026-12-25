import { DataTexture, DoubleSide, LinearFilter, Mesh, RedFormat, ShaderMaterial, Vector2, Vector4 } from "three";
import { smooth } from "../survey/ease";
import type { Bit, End } from "../survey/lines";
import type { Kit, Model } from "../survey/place";
import type { HouseBuilt } from "./build";
import { PAD } from "./course";
import { CELLS, DIRTY, FROM as TILES, ROUTE, SCORES, STRIP_FROM, TILE, WASH, WIDE, holdAt, roofAt, toU, toV, washAt } from "./dirt";
import { bodyFragment, bodyVertex } from "./shaders";

const WATER = "#4ea3e0";
const JETS = 11;

/** The houses under their points, and the clean of the main one's roof. */
export function model({ glsl, shared, photo, sun, add, shape, line, path }: Kit, { bodies }: HouseBuilt): Model {
  const value = <T>(v: T) => ({ value: v });
  const geometry = shape({ position: [bodies.position, 3], aStand: [bodies.stand, 4], aFace: [bodies.face, 2] });
  const score = new DataTexture(SCORES, CELLS, CELLS, RedFormat);
  score.minFilter = score.magFilter = LinearFilter;
  score.needsUpdate = true;
  const wash = {
    uC: value(-1), uHeat: value(0), uScore: value(score),
    uRoute: value(ROUTE.map((r) => new Vector4(...r.v, ...r.t))), uStrip: value(new Vector2(STRIP_FROM, WIDE)), uTiles: value(new Vector4(TILES.u, TILES.v, TILE, CELLS)),
  };
  const solid = new Mesh(geometry, new ShaderMaterial({
    side: DoubleSide, uniforms: { ...shared, ...photo, ...sun, uDeep: value(0.6), ...wash },
    vertexShader: bodyVertex(glsl), fragmentShader: bodyFragment(glsl), polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
  }));
  add(solid, 1);

  const way = path(Array.from({ length: 321 }, (_, i) => {
    const t = WASH[0] + ((WASH[1] - WASH[0]) * i) / 320;
    const [x, z] = washAt(t);
    return { x, z, h: holdAt(t) - 1.1 - PAD[1], t };
  }));
  const none = (): End => [0, 0, 0, 0];
  const route = line(way, "#ffffff", 1.25, 6, { dash: 1.5, over: true });
  const flown = line(way, WATER, 2.25, 7, { own: true, trail: 1000, over: true });
  const jet = line(Array.from({ length: JETS }, (): Bit => ({ a: none(), b: none(), run: [0, 0], long: [0, 0] })), "#d9effc", 1.25, 8);

  return {
    shadows: [new Mesh(geometry)],
    show(m) {
      solid.visible = m.scan > 0.5;
      wash.uC.value = m.clean;
      wash.uHeat.value = m.heat;
    },
    washing(m) {
      if (m.clean <= 1.2) return null;
      // Up from the court to the first strip, along the route, and home again.
      const [a, b] = [washAt(m.clean), [PAD[0], PAD[2]] as const];
      const away = smooth(m.clean, WASH[0] - 0.85, WASH[0]) * (1 - smooth(m.clean, WASH[1] + 0.05, WASH[1] + 1.25));
      const up = smooth(m.clean, WASH[0] - 0.9, WASH[0] - 0.35) * (1 - smooth(m.clean, WASH[1] + 0.6, WASH[1] + 1.45));
      return { x: b[0] + (a[0] - b[0]) * away, h: (holdAt(m.clean) + 1.2 * (1 - away) - PAD[1]) * up, z: b[1] + (a[1] - b[1]) * away, heading: -Math.PI * 0.75 };
    },
    under: (x, z) => roofAt(x, z)?.y,
    fly(m, _, { x, h, z }) {
      const on = m.lines ? 1 : 0;
      const flying = smooth(m.clean, WASH[0], WASH[0] + 0.05) * (1 - smooth(m.clean, WASH[1] - 0.04, WASH[1]));
      route.on = on * 0.6 * smooth(m.clean, DIRTY[1] - 0.1, DIRTY[1] + 0.3) * (1 - smooth(m.clean, WASH[1], WASH[1] + 0.6));
      flown.uniforms.uT.value = m.clean;
      flown.on = on * 0.9 * (1 - smooth(m.clean, WASH[1] + 0.1, WASH[1] + 0.8));
      // The water: a flat fan from the drone across the strip under it.
      const water = 0.5 * flying * (m.drone ? 1 : 0);
      jet.on = water;
      if (water < 0.004) return;
      const [u, v] = [toU(x, z), toV(x, z)];
      for (let i = 0; i < JETS; i++) {
        const to = u + (i / (JETS - 1) - 0.5) * WIDE * 0.94;
        const [bx, bz] = [(to - v) * Math.SQRT1_2, (to + v) * Math.SQRT1_2];
        const roof = roofAt(bx, bz)?.y;
        jet.put(i, [x, PAD[1], z, h - 0.2], [bx, PAD[1], bz, roof === undefined ? h - 0.2 : roof - PAD[1] + 0.05]);
      }
      jet.changed();
    },
    dispose: () => score.dispose(),
  };
}
