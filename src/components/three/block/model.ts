import { AddEquation, BufferAttribute, CustomBlending, DataTexture, DoubleSide, FloatType, Mesh, RedFormat, RGBAFormat, ShaderMaterial, SrcColorFactor, type Texture, Vector4, ZeroFactor } from "three";
import { daylight, type Day } from "../survey/daylight";
import { smooth } from "../survey/ease";
import { light as lightOf } from "../survey/light";
import { once, type Bit } from "../survey/lines";
import type { Kit, Model } from "../survey/place";
import { makeLeafage, makeWasher } from "../survey/washer";
import type { BlockBuilt } from "./build";
import { FLIGHT } from "./course";
import { ACROSS, AWAY, HOSE, KEEP_OUT, ROUTE, SCORES, TIMES, TOP, UP, WASH, endsOf, flightAt, focusOf, hoseAt, hoseShown, washing } from "./dirt";
import * as glsl from "./shaders";
import { G0, toFrame, toWorld } from "./site";

/** The way it looked as the scan brought it home. */
const LANDED = FLIGHT.droneAt(99).heading;

/** The apartment block: its faces with their own light, its glass, and the drone beside it. */
export function model(kit: Kit, { solid, faces, spray: drawn }: BlockBuilt): Model {
  const { glsl: shared3, shared, sun, add, shape, line, renderer, density } = kit;
  const value = <T>(v: T) => ({ value: v });
  const light = lightOf();
  const uDay: { value: Texture | null } = value(new DataTexture(new Float32Array([0.6, 0.25, 0, 1]), 1, 1, RGBAFormat, FloatType));
  uDay.value!.needsUpdate = true;
  const score = new DataTexture(SCORES, ACROSS, UP * 4, RedFormat);
  const times = new DataTexture(TIMES.list, TIMES.across, 4, RGBAFormat, FloatType);
  score.needsUpdate = times.needsUpdate = true;
  const wash = { uC: value(-1), uHeat: value(0), uFocus: value(new Vector4(1, 1, 1, 1)), uGrime: value(0), uScore: value(score), uTimes: value(times) };
  const washer = makeWasher(kit, { away: AWAY, nozzle: [1.04, 0.2], hose: HOSE, light, uC: wash.uC });
  const base = { ...shared, ...sun, ...wash, uDrone: value(washer.at) };

  const geometry = shape({ position: [solid.position, 3], aNormal: [solid.normal, 4], aLook: [solid.look, 4], aSeen: [solid.seen, 1] });
  geometry.setIndex(once(new BufferAttribute(solid.index, 1)));
  // The same corners again, each as one place to look out from.
  const corners = solid.position.length / 3;
  const lookouts = shape({ position: [solid.probe, 3], aNormal: [solid.normal, 4] });
  const body = new Mesh(geometry, new ShaderMaterial({ uniforms: { ...base, uDay, uGain: value(1) }, vertexShader: glsl.solidVertex(shared3), fragmentShader: glsl.solidFragment(shared3), polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: 2 }));
  add(body, 1);

  const sheet = (s: BlockBuilt["faces"]["glass"], spot = false) => {
    const g = shape({ position: [s.position, 3], aNormal: [s.normal, 4], [spot ? "aSpot" : "aPane"]: [s.pane, 4], aLook: [s.look, 4], aSeen: [s.seen, 1] });
    g.setIndex(once(new BufferAttribute(s.index, 1)));
    return g;
  };
  const glass = new Mesh(sheet(faces.glass), new ShaderMaterial({ side: DoubleSide, uniforms: base, vertexShader: glsl.glassVertex(shared3), fragmentShader: glsl.glassFragment(shared3), polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: 2 }));
  add(glass, 1);
  const cap = new Mesh(shape({ position: [faces.cap.position, 3], aSeen: [faces.cap.seen, 1] }), new ShaderMaterial({ side: DoubleSide, uniforms: shared, vertexShader: glsl.capVertex(shared3), fragmentShader: glsl.capFragment, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 }));
  add(cap, 1);
  // The marks the water leaves darken what they lie on.
  const streak = new Mesh(sheet(faces.streak, true), new ShaderMaterial({ side: DoubleSide, transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: ZeroFactor, blendDst: SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, uniforms: base, vertexShader: glsl.streakVertex(shared3), fragmentShader: glsl.streakFragment(shared3) }));
  add(streak, 3);
  const rail = new Mesh(sheet(faces.rail), new ShaderMaterial({ side: DoubleSide, transparent: true, depthWrite: false, uniforms: base, vertexShader: glsl.railVertex(shared3), fragmentShader: glsl.railFragment(shared3) }));
  add(rail, 5);

  // The open side of every balcony, from the ground to the roof, just outside its rails.
  const hatched = KEEP_OUT.flatMap(({ side, from, to, wall }) => {
    const out = wall + (side === 1 || side === 2 ? 0.1 : -0.1);
    const [low, high] = [G0 + 0.1, TOP - 1.27];
    const [nx, nz] = toWorld(side % 2 ? 2 - side : 0, side % 2 ? 0 : side - 1);
    return [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].map(([s, t]) => {
      const along = from + (to - from) * s;
      const [x, z] = side % 2 ? toWorld(out, along) : toWorld(along, out);
      return { at: [x, low + (high - low) * t, z], pane: [(to - from) * s, (high - low) * t, to - from, high - low], out: [nx, nz, side] };
    });
  });
  const uHatch = value(0);
  const hatch = new Mesh(shape({ position: [new Float32Array(hatched.flatMap((p) => p.at)), 3], aPane: [new Float32Array(hatched.flatMap((p) => p.pane)), 4], aOut: [new Float32Array(hatched.flatMap((p) => p.out)), 3] }), new ShaderMaterial({ side: DoubleSide, transparent: true, depthWrite: false, uniforms: { uOn: uHatch, uFocus: wash.uFocus }, vertexShader: glsl.hatchVertex, fragmentShader: glsl.hatchFragment }));
  add(hatch, 6);

  const leafage = makeLeafage(kit, faces.leaves, drawn, light);
  add(leafage.mesh, 1);

  // The route: every strip from the parapet down, and the way over to the next.
  const route = line(ROUTE.flatMap((strip, i): Bit[] => {
    const middle = { ...strip, from: (strip.from + strip.to) / 2, to: (strip.from + strip.to) / 2 };
    const [a, b] = [endsOf(middle, TOP - 0.2)[0], endsOf(middle, G0 + 0.4)[0]];
    return [{ a: [a[0], G0, a[2], a[1] - G0], b: [b[0], G0, b[2], b[1] - G0], run: [i, i], long: [0, TOP - G0] }];
  }), "#ffffff", 1.25, 6, { dash: 1.5 });
  let day: Day | null = null;

  return {
    shadows: [new Mesh(geometry)],
    async lit(stop) {
      day = await daylight(renderer, { solid: geometry, lookouts, corners, middle: [0, G0 + 13, 0], half: 26, shade: { vertexShader: shared3.shadeVertex, fragmentShader: shared3.shadeFragment }, toWorld: glsl.frame, density }, stop);
      if (!day) return;
      body.material.uniforms.uGain.value = day.gain;
      uDay.value?.dispose();
      uDay.value = day.picture.texture;
    },
    show(m, { settle }) {
      const on = m.scan > 0.3;
      body.visible = glass.visible = rail.visible = on;
      cap.visible = on && settle < 0.6;
      streak.visible = leafage.mesh.visible = settle > 0;
      wash.uC.value = m.clean;
      wash.uHeat.value = m.heat;
      // The pack's own pictures of a wall are taken close by, where the dirt shows as heavy as it is.
      wash.uGrime.value = m.lines ? 0.25 : 1;
      (wash.uFocus.value as Vector4).fromArray(focusOf(m.clean));
      // The balconies stay marked until the drone is on its way home.
      uHatch.value = m.heat * (1 - smooth(m.clean, WASH[1] + 0.2, WASH[1] + 1));
      hatch.visible = uHatch.value > 0;
    },
    washing(m) {
      if (m.clean <= AWAY[0]) return null;
      const { u, v, y, look, out } = flightAt(m.clean);
      const [x, z] = toWorld(u, v);
      // It turns from the way it landed to the wall, and home again.
      const [lx, lz] = toWorld(...look);
      const [dx, dz] = [Math.sin(LANDED) * (1 - out) + lx * out, -Math.cos(LANDED) * (1 - out) + lz * out];
      return { x, h: y - G0, z, heading: Math.atan2(dx, -dz) };
    },
    fly(m, frame, at) {
      route.on = (m.lines ? 0.5 : 0) * smooth(m.clean, 2.5, 2.9) * (1 - smooth(m.clean, WASH[0] + 0.2, WASH[0] + 1));
      washer.fly(m, frame, at, {
        shown: hoseShown(m.clean),
        way: ([x, y, z]) => {
          const [u, v] = toFrame(x, z);
          return hoseAt(m.clean, [u, y, v]);
        },
        flow() {
          const now = washing(m.clean);
          if (!now) return null;
          const [a, b] = endsOf(now.strip, now.y);
          return { a, b, on: now.on };
        },
      });
    },
    dispose() {
      day?.picture.dispose();
      leafage.dispose();
      score.dispose();
      times.dispose();
      uDay.value?.dispose();
    },
  };
}
