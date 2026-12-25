import { AddEquation, BufferAttribute, CustomBlending, DataTexture, DepthTexture, DoubleSide, FloatType, Group, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, NearestFilter, OneFactor, OrthographicCamera, Points, RedFormat, RGBAFormat, Scene, ShaderMaterial, SrcColorFactor, PlaneGeometry, type Texture, Vector2, Vector3, Vector4, WebGLRenderTarget, ZeroFactor } from "three";
import { smooth } from "../survey/ease";
import type { Bit, End } from "../survey/lines";
import type { Kit, Model } from "../survey/place";
import { seeded } from "../survey/random";
import type { BlockBuilt } from "./build";
import { FLIGHT } from "./course";
import { DISCS, REACH, buildCraft } from "./craft";
import { ACROSS, AWAY, HOSE, KEEP_OUT, ROUTE, SCORES, TIMES, TOP, UP, WASH, endsOf, flightAt, focusOf, hoseAt, washing } from "./dirt";
import * as glsl from "./shaders";
import { G0, toFrame, toWorld } from "./site";

/** How many ways each place looks out for its daylight. */
const LOOKS = { full: 72, light: 32 } as const;
/** How far the nozzle stands out in front of the drone, and over its middle. */
const NOZZLE = [1.04, 0.2] as const;
/** The way it looked as the scan brought it home. */
const LANDED = FLIGHT.droneAt(99).heading;

/** One spray of leaves, drawn once: how far inside a leaf each place is (0.5 at its edge) and how light that leaf is. */
function sprayPicture(): DataTexture {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  const rnd = seeded(7);
  const all = Array.from({ length: 74 }, (_, i) => {
    const [turn, far] = [i * 2.39996 + rnd() * 0.5, 0.45 * Math.sqrt((i + 0.5) / 74)];
    return { x: 0.5 + Math.cos(turn) * far, y: 0.5 + Math.sin(turn) * far, way: turn + (rnd() - 0.5) * 2.4, long: 0.04 + rnd() * 0.02, wide: 0.017 + rnd() * 0.008, tone: rnd() };
  });
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const [x, y] = [(i + 0.5) / size, (j + 0.5) / size];
      let [best, tone] = [0, 0.5];
      for (const l of all) {
        const [dx, dy] = [x - l.x, y - l.y];
        const a = (dx * Math.cos(l.way) + dy * Math.sin(l.way)) / l.long;
        const b = (dy * Math.cos(l.way) - dx * Math.sin(l.way)) / l.wide;
        // Pointed at both ends, with a rib down the middle.
        const in1 = 1 - Math.abs(b) / Math.max(0.001, 1 - a * a);
        if (Math.abs(a) >= 1 || in1 < -1) continue;
        const k = 0.5 + in1 * 0.5;
        if (k > best) [best, tone] = [k, l.tone * (0.82 + 0.18 * Math.min(1, Math.abs(b) * 4))];
      }
      data.set([tone * 255, 0, 0, Math.min(1, best) * 255], (j * size + i) * 4);
    }
  }
  const picture = new DataTexture(data, size, size, RGBAFormat);
  picture.generateMipmaps = true;
  picture.minFilter = LinearMipmapLinearFilter;
  picture.magFilter = LinearFilter;
  picture.needsUpdate = true;
  return picture;
}

/** The apartment block: its faces with their own light, its glass, and the drone beside it. */
export function model(kit: Kit, { solid, faces }: BlockBuilt): Model {
  const { glsl: shared3, shared, sun, add, shape, line, renderer, density } = kit;
  const value = <T>(v: T) => ({ value: v });
  const uDay: { value: Texture | null } = value(new DataTexture(new Float32Array([0.6, 0.25, 0, 1]), 1, 1, RGBAFormat, FloatType));
  uDay.value!.needsUpdate = true;
  const score = new DataTexture(SCORES, ACROSS, UP * 4, RedFormat);
  const times = new DataTexture(TIMES.list, TIMES.across, 4, RGBAFormat, FloatType);
  score.needsUpdate = times.needsUpdate = true;
  const wash = { uC: value(-1), uHeat: value(0), uFocus: value(new Vector4(1, 1, 1, 1)), uGrime: value(0), uScore: value(score), uTimes: value(times), uDrone: value(new Vector4()) };
  const base = { ...shared, ...sun, ...wash };

  const geometry = shape({ position: [solid.position, 3], aNormal: [solid.normal, 4], aLook: [solid.look, 4], aSeen: [solid.seen, 1] });
  geometry.setIndex(new BufferAttribute(solid.index, 1));
  const body = new Mesh(geometry, new ShaderMaterial({ uniforms: { ...base, uDay, uGain: value(1) }, vertexShader: glsl.solidVertex(shared3), fragmentShader: glsl.solidFragment(shared3), polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: 2 }));
  add(body, 1);

  const sheet = (s: BlockBuilt["faces"]["glass"], spot = false) => {
    const g = shape({ position: [s.position, 3], aNormal: [s.normal, 4], [spot ? "aSpot" : "aPane"]: [s.pane, 4], aLook: [s.look, 4], aSeen: [s.seen, 1] });
    g.setIndex(new BufferAttribute(s.index, 1));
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

  const leaves = faces.leaves;
  const lg = shape({ position: [leaves.position, 3], aCorner: [leaves.corner, 3], aOut: [leaves.out, 3], aSpray: [leaves.spray, 4], aSeen: [leaves.seen, 1] });
  lg.setIndex(new BufferAttribute(leaves.index, 1));
  const spray = sprayPicture();
  const leafage = new Mesh(lg, new ShaderMaterial({ side: DoubleSide, alphaToCoverage: true, uniforms: { ...base, ...kit.photo, uSpray: value(spray) }, vertexShader: glsl.sprayVertex(shared3), fragmentShader: glsl.sprayFragment }));
  add(leafage, 1);

  const craft = new Group();
  const { body: hull, blades } = buildCraft();
  const seen = value(0);
  const turn = value(0);
  const spin = value(0);
  const frame = new Mesh(hull, new ShaderMaterial({ side: DoubleSide, transparent: true, uniforms: { ...sun, uOn: seen }, vertexShader: glsl.craftVertex, fragmentShader: glsl.craftFragment }));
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

  // The hose: a pale line on a dark one, so it reads on brick and on sky.
  const none = (): End => [0, 0, 0, 0];
  const pieces = () => Array.from({ length: HOSE - 1 }, (): Bit => ({ a: none(), b: none(), run: [0, 0], long: [0, 0] }));
  const [sheath, hose] = [line(pieces(), "#12222e", 4, 7), line(pieces(), "#a9cfe8", 1.75, 8)];
  // The route: every strip from the parapet down, and the way over to the next.
  const route = line(ROUTE.flatMap((strip, i): Bit[] => {
    const middle = { ...strip, from: (strip.from + strip.to) / 2, to: (strip.from + strip.to) / 2 };
    const [a, b] = [endsOf(middle, TOP - 0.2)[0], endsOf(middle, G0 + 0.4)[0]];
    return [{ a: [a[0], G0, a[2], a[1] - G0], b: [b[0], G0, b[2], b[1] - G0], run: [i, i], long: [0, TOP - G0] }];
  }), "#ffffff", 1.25, 6, { dash: 1.5 });
  const water = { uOn: value(0), uC: wash.uC, uFrom: value(new Vector3()), uA: value(new Vector3()), uB: value(new Vector3()), uOff: value(new Vector3()) };
  const RAYS = 20;
  const net = (rows: number[], sheet = 0) => rows.slice(1).flatMap((_, j) => Array.from({ length: RAYS }, (__, i) => [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]].flatMap(([x, y]) => [x / RAYS, rows[y], sheet])).flat());
  const wet = (rows: number[], sheets: number[], vertexShader: string, fragmentShader: string) => new Mesh(shape({ position: [new Float32Array(sheets.flatMap((sheet) => net(rows, sheet))), 3] }), new ShaderMaterial({ side: DoubleSide, transparent: true, depthWrite: false, uniforms: water, vertexShader, fragmentShader }));
  const fan = wet([0, 0.25, 0.5, 0.75, 1], [-1, 0, 1], glsl.fanVertex, glsl.fanFragment);
  const mist = wet([-1, 0, 1], [0, 1], glsl.mistVertex, glsl.mistFragment);
  add(mist, 8);
  add(fan, 9);

  let day: WebGLRenderTarget | null = null;

  return {
    shadows: [new Mesh(geometry)],
    /** How much of the sky and of the lit ground each corner of the building sees: looked at from all round, once. */
    async lit() {
      const { extensions } = renderer;
      if (!extensions.has("EXT_color_buffer_float") && !extensions.has("EXT_color_buffer_half_float")) return;
      const count = solid.position.length / 3;
      const size = new Vector2(256, Math.ceil(count / 256));
      day = new WebGLRenderTarget(size.x, size.y, { type: HalfFloatType, format: RGBAFormat, minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: false });
      const view = new WebGLRenderTarget(640, 640, { depthTexture: new DepthTexture(640, 640), minFilter: NearestFilter, magFilter: NearestFilter });
      const eye = new OrthographicCamera(-26, 26, 26, -26, 1, 90);
      const middle = new Vector3(0, G0 + 13, 0);
      const uEye = value(new Matrix4());
      const uWay = value(new Vector3());
      const dark = new ShaderMaterial({ side: DoubleSide, uniforms: { uSun: uEye }, vertexShader: shared3.shadeVertex, fragmentShader: shared3.shadeFragment, colorWrite: false });
      const cast = new Mesh(geometry, dark);
      const probes = new Points(shape({ position: [solid.probe, 3], aNormal: [solid.normal, 4] }), new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, uniforms: { uEye, uWay, uSize: value(size), uDepth: value(view.depthTexture) }, vertexShader: glsl.dayVertex, fragmentShader: glsl.dayFragment }));
      const [outside, inside] = [new Scene(), new Scene()];
      cast.frustumCulled = probes.frustumCulled = false;
      outside.add(cast);
      inside.add(probes);
      const looks = density < 1 ? LOOKS.light : LOOKS.full;
      const clear = renderer.autoClear;
      for (let i = 0; i < looks; i++) {
        // Even ways all round, up and down.
        const y = 1 - (2 * i + 1) / looks;
        const flat = Math.sqrt(1 - y * y);
        uWay.value.set(Math.cos(i * 2.399963) * flat, y, Math.sin(i * 2.399963) * flat);
        eye.position.copy(middle).addScaledVector(uWay.value, 45);
        eye.lookAt(middle);
        eye.updateMatrixWorld();
        uEye.value.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
        renderer.setRenderTarget(view);
        renderer.render(outside, eye);
        renderer.setRenderTarget(day);
        renderer.autoClear = i === 0;
        renderer.render(inside, eye);
        renderer.autoClear = clear;
        renderer.setRenderTarget(null);
        // The page breathes between a few looks and the next.
        if (i % 8 === 7) await new Promise((done) => setTimeout(done, 0));
      }
      body.material.uniforms.uGain.value = 4 / looks;
      uDay.value?.dispose();
      uDay.value = day.texture;
      probes.geometry.dispose();
      (probes.material as ShaderMaterial).dispose();
      dark.dispose();
      view.depthTexture?.dispose();
      view.dispose();
    },
    show(m, { settle }) {
      const on = m.scan > 0.3;
      body.visible = glass.visible = rail.visible = on;
      cap.visible = on && settle < 0.6;
      streak.visible = leafage.visible = settle > 0;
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
    fly(m, { k, px, dpr, eye }, { x, y, z, heading }) {
      const near = smooth(m.scan, -0.35, 0.05);
      seen.value = near * smooth(k, 0.12, 0.4);
      craft.visible = seen.value > 0.004;
      craft.position.set(x, y, z);
      const away = m.clean > AWAY[0] && m.clean < AWAY[1];
      // It leans into its way while it flies.
      const lean = 0.13 * smooth(m.scan, 0.7, 1.4) * (1 - smooth(m.scan, 7.6, 8.4));
      craft.rotation.set(-lean, -heading, 0, "YXZ");
      turn.value = (away ? m.clean : m.scan) * 41;
      spin.value = away ? smooth(m.clean, AWAY[0], AWAY[0] + 0.3) * (1 - smooth(m.clean, AWAY[1] - 0.25, AWAY[1])) : smooth(m.scan, 0.1, 0.45) * (1 - smooth(m.scan, 9.1, 9.5));
      wash.uDrone.value.set(x, y, z, away ? 1 : 0);

      halo.uAt.value.set(x, y, z);
      halo.uSize.value = (eye.position.distanceTo(craft.position) * 13 * dpr) / px;
      halo.uOn.value = m.lines ? 0.9 * smooth(k, 0.2, 0.5) * (1 - smooth(m.scan, 7.9, 8.6)) : 0;
      ring.visible = halo.uOn.value > 0;

      const on = m.lines && away ? 1 : 0;
      route.on = (m.lines ? 0.5 : 0) * smooth(m.clean, 2.5, 2.9) * (1 - smooth(m.clean, WASH[0] + 0.2, WASH[0] + 1));
      hose.on = sheath.on = on * smooth(m.clean, AWAY[0], AWAY[0] + 0.2) * (1 - smooth(m.clean, AWAY[1] - 0.2, AWAY[1]));
      const [nx, nz] = [Math.sin(heading), -Math.cos(heading)];
      if (on) {
        const [hu, hv] = toFrame(x - nx * 0.3, z - nz * 0.3);
        const run = hoseAt(m.clean, [hu, y - 0.12, hv]);
        for (let i = 1; i < run.length; i++) {
          const [a, b] = [run[i - 1], run[i]].map((p): End => [p[0], G0, p[2], p[1] - G0]);
          hose.put(i - 1, a, b);
          sheath.put(i - 1, a, b);
        }
        hose.changed();
        sheath.changed();
      }
      const now = on ? washing(m.clean) : null;
      fan.visible = mist.visible = now !== null;
      if (!now) return;
      const [a, b] = endsOf(now.strip, now.y);
      water.uOn.value = now.on;
      water.uFrom.value.set(x + nx * NOZZLE[0], y + NOZZLE[1], z + nz * NOZZLE[0]);
      water.uA.value.set(...a);
      water.uB.value.set(...b);
      water.uOff.value.set(-nx, 0, -nz);
    },
    dispose() {
      day?.dispose();
      spray.dispose();
      score.dispose();
      times.dispose();
      uDay.value?.dispose();
    },
  };
}
