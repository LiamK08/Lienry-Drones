import { BufferAttribute, DataTexture, DoubleSide, FloatType, Mesh, RedFormat, RGBAFormat, ShaderMaterial, type Texture } from "three";
import { daylight, type Day } from "../survey/daylight";
import { clamp, smooth } from "../survey/ease";
import { light as lightOf } from "../survey/light";
import { once, type Bit } from "../survey/lines";
import type { Kit, Model } from "../survey/place";
import type { P3 } from "../survey/shapes";
import { makeWasher } from "../survey/washer";
import type { FarmBuilt } from "./build";
import { FLIGHT } from "./course";
import { ACROSS, AWAY, HOSE, ROUTE, SCORES, SETTLE, UP, WASH, bandOn, endsOf, flightAt, hoseAt, washing } from "./dirt";
import * as glsl from "./shaders";
import { G0, ROWS, TABLES, placeOn, toWorld } from "./site";

/** The way it looked as the scan brought it back. */
const LANDED = FLIGHT.droneAt(99).heading;
/** South, up the slope of the panels. */
const FACING = Math.PI;
/** Part of the way round from one heading to another, by the shorter side. */
const toward = (a: number, b: number, k: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
/** The way out of a panel's face, and the way along a row. */
const OUT = ((): P3 => {
  const [a, b] = [placeOn(TABLES[12], 9, 1), placeOn(TABLES[12], 9, 1, 1)];
  return [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
})();
const ALONG = ((): P3 => { const [x, z] = toWorld(1, 0); return [x, 0, z]; })();

/** The solar farm: its glass, what carries it, the grass under it, the power unit, and our trailer with the drone. */
export function model(kit: Kit, { solid, glass, turf }: FarmBuilt): Model {
  const { glsl: shared3, shared, sun, add, shape, line, renderer, density } = kit;
  const value = <T>(v: T) => ({ value: v });
  const uDay: { value: Texture | null } = value(new DataTexture(new Float32Array([0.6, 0.25, 0, 1]), 1, 1, RGBAFormat, FloatType));
  uDay.value!.needsUpdate = true;
  const score = new DataTexture(SCORES, ACROSS, UP * ROWS.length, RedFormat);
  score.needsUpdate = true;
  const wash = { uC: value(-1), uHeat: value(0), uGrime: value(0), uScore: value(score) };
  const washer = makeWasher(kit, { away: AWAY, lance: [[0, -0.1, -0.22], [0, -0.62, -0.84]], nozzle: [0.86, -0.64], hose: HOSE, thick: [3.2, 1.5], arch: 0.1, light: lightOf(2048), uC: wash.uC });
  const base = { ...shared, ...sun, ...wash, uDrone: value(washer.at) };

  const geometry = shape({ position: [solid.position, 3], aNormal: [solid.normal, 4], aLook: [solid.look, 4], aSeen: [solid.seen, 1], aFoot: [solid.foot, 1] });
  geometry.setIndex(once(new BufferAttribute(solid.index, 1)));
  // The same corners again, each as one place to look out from.
  const corners = solid.position.length / 3;
  const lookouts = shape({ position: [solid.probe, 3], aNormal: [solid.normal, 4] });
  const body = new Mesh(geometry, new ShaderMaterial({ side: DoubleSide, uniforms: { ...base, uDay, uGain: value(1) }, vertexShader: glsl.solidVertex(shared3), fragmentShader: glsl.solidFragment(shared3) }));
  add(body, 1);
  const pane = shape({ position: [glass.position, 3], aOut: [glass.normal, 3], aPane: [glass.pane, 4], aSeen: [glass.seen, 1], aFoot: [glass.foot, 1] });
  pane.setIndex(once(new BufferAttribute(glass.index, 1)));
  const panels = new Mesh(pane, new ShaderMaterial({ side: DoubleSide, uniforms: base, vertexShader: glsl.glassVertex(shared3), fragmentShader: glsl.glassFragment(shared3) }));
  add(panels, 1);
  const grass = new Mesh(shape({ position: [turf.position, 3], aBlade: [turf.blade, 4], aInfo: [turf.info, 2] }), new ShaderMaterial({ side: DoubleSide, uniforms: { ...shared }, vertexShader: glsl.turfVertex(shared3), fragmentShader: glsl.turfFragment }));
  add(grass, 1);

  // The route: every strip along its row, and round to the next.
  const middle = (i: number, along: number): P3 => {
    const { row, half } = ROUTE[i];
    const [a, b] = bandOn(half);
    const { tables, long } = ROWS[row];
    const k = clamp(along / long);
    const t = tables[along > 27.4 && tables.length > 1 ? 1 : 0];
    return placeOn(t, k * long - t.at * 27.55, (a + b) / 2, 0.25);
  };
  const end = ([x, y, z]: P3): [number, number, number, number] => [x, G0, z, y - G0];
  const route = line(ROUTE.flatMap(({ from, to }, i): Bit[] => {
    const bits: Bit[] = [];
    const many = 6;
    const join = (a: P3, b: P3) => bits.push({ a: end(a), b: end(b), run: [i, i], long: [0, 0] });
    for (let k = 0; k < many; k++) join(middle(i, from + ((to - from) * k) / many), middle(i, from + ((to - from) * (k + 1)) / many));
    const next = ROUTE[i + 1];
    if (next) join(middle(i, to), middle(i + 1, next.from));
    return bits;
  }), "#ffffff", 1.25, 6);
  let day: Day | null = null;

  return {
    shadows: [new Mesh(geometry)],
    async lit(stop) {
      day = await daylight(renderer, { solid: geometry, lookouts, corners, middle: [0, G0, 0], half: 52, shade: { vertexShader: shared3.shadeVertex, fragmentShader: shared3.shadeFragment }, density }, stop);
      if (!day) return;
      body.material.uniforms.uGain.value = day.gain;
      uDay.value?.dispose();
      uDay.value = day.picture.texture;
    },
    show(m) {
      body.visible = panels.visible = m.scan > 0.3;
      grass.visible = m.clean > SETTLE[0];
      wash.uC.value = m.clean;
      wash.uHeat.value = m.heat;
      // The pack's own pictures of a row are taken close by, where the dust shows as heavy as it is.
      wash.uGrime.value = m.lines ? 0 : 1;
    },
    washing(m) {
      if (m.clean <= AWAY[0]) return null;
      const { u, v, y, out, looks } = flightAt(m.clean);
      const [x, z] = toWorld(u, v);
      // Out along the open strip it looks where it flies, and turns to the panels as it comes to the first row.
      const heading = looks === null ? toward(LANDED, FACING, smooth(out, 0, 0.8)) : toward(toward(LANDED, looks, smooth(out, 0, 0.1)), FACING, smooth(out, 0.8, 1));
      return { x, h: y - G0, z, heading };
    },
    fly(m, frame, at) {
      route.on = (m.lines ? 0.5 : 0) * smooth(m.clean, 2.5, 2.9) * (1 - smooth(m.clean, WASH[0] + 0.2, WASH[0] + 1));
      // It leans into its way along the row; facing south, the west is on its right.
      const pace = m.clean > AWAY[0] && m.clean < AWAY[1] ? (flightAt(m.clean + 0.04).u - flightAt(m.clean - 0.04).u) / 0.08 : 0;
      washer.fly(m, frame, at, {
        way: (tail) => hoseAt(m.clean, tail),
        off: OUT,
        part: ALONG,
        roll: -0.16 * Math.tanh(pace / 30),
        flow() {
          const now = washing(m.clean);
          if (!now) return null;
          const [a, b] = endsOf(now.strip, now.along);
          return { a, b, on: now.on };
        },
      });
    },
    dispose() {
      day?.picture.dispose();
      score.dispose();
    },
  };
}
