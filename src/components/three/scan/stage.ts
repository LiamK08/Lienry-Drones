import { BufferAttribute, BufferGeometry, DoubleSide, Group, InstancedBufferAttribute, InstancedBufferGeometry, LinearSRGBColorSpace, Mesh, PerspectiveCamera, PlaneGeometry, Points, Scene, ShaderMaterial, Vector3, Vector4, WebGLRenderer } from "three";
import { premultiplied } from "./blend";
import { CLOUD_PASSES, createCloud } from "./cloud";
import { NOZZLE, PORT, buildDrone } from "./drone";
import * as glsl from "./shaders";
import { TALL, WIDE, shotAt, type View } from "./shots";
import { SCAN_ENDS, ZONES_FROM, cleanTime, rescanBeat, rescanY, scanBeat, scanY, storyNumbers, type StoryNumbers } from "./story";
import { CLEAN, D, DOCK, FLOORS, H, LANTERN, RECORD, RECORD_BLOCKS, ROOF_Y, W, buildFrameStrips, buildPanes, buildRouteStrips, seeded, washPath, type Pane, type Vec3 } from "./world";

const FOV = 30;
/** After the last scroll or pointer move the scene drifts on for this long, then holds still (and stops drawing). */
const REST_MS = 4200;
/** How long the shown story takes to close most of the gap to the scroll position. */
const CATCH_UP_MS = 130;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** What the page writes beside the picture, from the same numbers the picture is drawn from (story.ts). */
export type Reading = StoryNumbers & {
  /** The story's place, as story.ts counts it. */
  s: number;
  /** Each label's place on the stage in CSS pixels, and how far it has arrived (0 hidden, 1 shown). */
  labels: { id: LabelId; x: number; y: number; on: number }[];
};
export type LabelId = "north" | "east" | "roof" | "shopfront" | "map-north" | "map-east" | "map-roof";

/** Where each zone's label points, on the building. */
const ANCHORS: { id: LabelId; at: Vec3 }[] = [
  { id: "north", at: [-W * 0.3, 27.4, D / 2 + 0.3] },
  { id: "east", at: [W / 2 + 0.3, 17.6, -D * 0.12] },
  { id: "roof", at: [LANTERN.x, ROOF_Y + LANTERN.h + 0.2, LANTERN.z] },
  { id: "shopfront", at: [-W * 0.12, 1.9, D / 2 + 0.3] },
];

export type StageOptions = {
  /** Backing pixels per CSS pixel. */
  dpr: number;
  /** How many of the cloud's equal passes to draw (CLOUD_PASSES is all of it). */
  passes?: number;
  onFrame?: (reading: Reading) => void;
  /** The first frame is on the canvas. */
  onReady?: () => void;
};

/**
 * The scan story: the demo building drawn from dust to scan, model, clean, check and record, as the page
 * scrolls. The page sets the place in the story (`to`); the stage eases after it, draws only while
 * something is changing, and rests a few seconds after the last input.
 */
export class ScanStage {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 1, 420);
  private readonly cloud: Points<BufferGeometry, ShaderMaterial>;
  private readonly panes: { back: Mesh; front: Mesh; material: ShaderMaterial };
  private readonly curtain = new Group();
  private readonly curtainMaterial: ShaderMaterial;
  private readonly fan: Mesh<BufferGeometry, ShaderMaterial>;
  private readonly route: Mesh<BufferGeometry, ShaderMaterial>;
  private readonly frame: Mesh<BufferGeometry, ShaderMaterial>;
  private readonly drone = buildDrone();
  private readonly tether: { mesh: Mesh<BufferGeometry, ShaderMaterial>; position: Float32Array };
  private readonly spray: Points<BufferGeometry, ShaderMaterial>;
  private readonly view: View = { target: [0, 20, 0], dist: 120, az: 1, pol: 1.2, shift: 0.18, follow: 0, aim: 0 };
  private readonly dronePlace = new Vector3();
  private readonly aim = new Vector3();
  private readonly v = Array.from({ length: 10 }, () => new Vector3());
  private readonly fillCloud: () => number;
  private readonly options: StageOptions;
  private width = 1;
  private height = 1;
  private target = -1;
  private shown = -1;
  private yaw = 0;
  private bank = 0;
  private time = 0;
  private energy = 1;
  private lastInput = 0;
  private lastFrame = 0;
  private raf = 0;
  private running = false;
  private ready = false;
  private placed = false;
  /** Backing pixels while something moves, as a share of the full resolution: lowered on a device that cannot keep up, full again at rest. */
  private quality = 1;
  private slow = 0;
  private pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  private disposed = false;

  constructor(canvas: HTMLCanvasElement, options: StageOptions) {
    this.options = options;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, stencil: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(options.dpr);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = LinearSRGBColorSpace;

    const { cloud, fill } = createCloud(options.passes ?? CLOUD_PASSES);
    this.fillCloud = fill;
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(cloud.position, 3));
    g.setAttribute("aData", new BufferAttribute(cloud.data, 4));
    g.setDrawRange(0, 0);
    const value = (value: number) => ({ value });
    this.cloud = new Points(
      g,
      new ShaderMaterial({
        ...premultiplied,
        uniforms: { uScan: value(0), uTime: value(0), uPx: value(1), uMax: value(9), uModel: value(0), uCloud: value(1), uStreet: value(1), uBandY: value(-20), uBand: value(0), uFog: value(95), uNear: value(0) },
        vertexShader: glsl.cloudVertex,
        fragmentShader: glsl.cloudFragment,
      }),
    );
    this.add(this.cloud, 1);

    const panes = buildPanes();
    const sun = new Vector3(-0.62, 0.34, 0.72).normalize();
    const material = new ShaderMaterial({
      ...premultiplied,
      side: DoubleSide,
      uniforms: { uModel: value(0), uWash: value(0), uTime: value(0), uDebris: value(0), uRescanY: value(-10), uFlow: value(1), uFold: value(0), uZone: { value: new Vector4() }, uSun: { value: sun }, uMap: { value: new Vector4(0, 0, 0.5, 30) } },
      vertexShader: glsl.paneVertex,
      fragmentShader: glsl.paneFragment,
    });
    // The far faces first, then the drone when it is behind the building, then the two the plan washes.
    const back = new Mesh(paneGeometry(panes.filter((p) => p.face === "S" || p.face === "W" || p.face === "R")), material);
    const front = new Mesh(paneGeometry(panes.filter((p) => p.face === "N" || p.face === "E")), material);
    this.panes = { back, front, material };
    this.add(back, 2);
    this.add(front, 4);

    const lines = buildFrameStrips();
    const lg = new BufferGeometry();
    lg.setAttribute("position", new BufferAttribute(lines.position, 3));
    lg.setAttribute("aLight", new BufferAttribute(lines.light, 1));
    this.frame = new Mesh(lg, new ShaderMaterial({ ...premultiplied, side: DoubleSide, uniforms: { uModel: value(0), uOn: value(1) }, vertexShader: glsl.frameVertex, fragmentShader: glsl.frameFragment }));
    this.add(this.frame, 5);

    const strips = buildRouteStrips();
    const rg = new BufferGeometry();
    rg.setAttribute("position", new BufferAttribute(strips.position, 3));
    rg.setAttribute("aRun", new BufferAttribute(strips.along, 2));
    this.route = new Mesh(rg, new ShaderMaterial({ ...premultiplied, side: DoubleSide, uniforms: { uRoute: value(0), uOn: value(0) }, vertexShader: glsl.routeVertex, fragmentShader: glsl.routeFragment }));
    this.add(this.route, 5);

    this.curtainMaterial = new ShaderMaterial({ ...premultiplied, side: DoubleSide, uniforms: { uOn: value(0) }, vertexShader: glsl.lightVertex, fragmentShader: glsl.curtainFragment });
    const cw = W + 1.8;
    const cd = D + 1.8;
    for (const [x, z, turn, length] of [
      [0, cd / 2, 0, cw],
      [0, -cd / 2, 0, cw],
      [cw / 2, 0, Math.PI / 2, cd],
      [-cw / 2, 0, Math.PI / 2, cd],
    ]) {
      const plane = new PlaneGeometry(length, 9);
      plane.setAttribute("aLight", new BufferAttribute(new Float32Array(4).fill(1), 1));
      const m = new Mesh(plane, this.curtainMaterial);
      m.position.set(x, 0, z);
      m.rotation.y = turn;
      m.renderOrder = 6;
      m.frustumCulled = false;
      this.curtain.add(m);
    }
    this.scene.add(this.curtain);

    const fg = new BufferGeometry();
    fg.setAttribute("position", new BufferAttribute(new Float32Array(9), 3));
    fg.setAttribute("aLight", new BufferAttribute(new Float32Array([1, 0, 0]), 1));
    fg.setAttribute("uv", new BufferAttribute(new Float32Array(6), 2));
    this.fan = new Mesh(fg, new ShaderMaterial({ ...premultiplied, side: DoubleSide, uniforms: { uOn: value(0) }, vertexShader: glsl.lightVertex, fragmentShader: glsl.fanFragment }));
    this.add(this.fan, 7);

    this.add(this.drone.group, 8);

    const n = TETHER_POINTS;
    const tg = new BufferGeometry();
    const position = new Float32Array(n * 6);
    const run = new Float32Array(n * 2);
    const index: number[] = [];
    for (let i = 0; i < n; i++) {
      run[i * 2] = run[i * 2 + 1] = i / (n - 1);
      if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
    }
    tg.setAttribute("position", new BufferAttribute(position, 3));
    tg.setAttribute("aRun", new BufferAttribute(run, 1));
    tg.setIndex(index);
    this.tether = { mesh: new Mesh(tg, new ShaderMaterial({ ...premultiplied, side: DoubleSide, uniforms: { uOn: value(0), uTime: value(0) }, vertexShader: glsl.tetherVertex, fragmentShader: glsl.tetherFragment })), position };
    this.add(this.tether.mesh, 9);

    const rnd = seeded(23);
    const sg = new BufferGeometry();
    sg.setAttribute("position", new BufferAttribute(new Float32Array(SPRAY_POINTS * 3), 3));
    sg.setAttribute("aSeed", new BufferAttribute(new Float32Array(SPRAY_POINTS * 3).map(() => rnd()), 3));
    this.spray = new Points(
      sg,
      new ShaderMaterial({ ...premultiplied, uniforms: { uFrom: { value: new Vector3() }, uTo: { value: new Vector3() }, uTime: value(0), uPx: value(1), uOn: value(0), uReach: value(2.4) }, vertexShader: glsl.sprayVertex, fragmentShader: glsl.sprayFragment }),
    );
    this.add(this.spray, 10);
  }

  private add(object: Mesh | Points | Group, order: number) {
    object.traverse((o) => {
      o.renderOrder = order;
      o.frustumCulled = false;
    });
    this.scene.add(object);
  }

  /** Makes the cloud a pass at a time between frames, compiles the shaders, then draws. Resolves once the first frame is up. */
  async load(): Promise<void> {
    const breathe = () => new Promise<void>((done) => setTimeout(done, 0));
    const passes = this.options.passes ?? CLOUD_PASSES;
    for (let i = 0; i < passes; i++) {
      this.cloud.geometry.setDrawRange(0, this.fillCloud());
      await breathe();
      if (this.disposed) return;
    }
    await this.renderer.compileAsync(this.scene, this.camera);
    if (this.disposed) return;
    this.ready = true;
    this.shown = this.target;
    this.draw(performance.now());
    this.options.onReady?.();
    if (this.running) this.wake();
  }

  resize(width: number, height: number) {
    if (!width || !height || (width === this.width && height === this.height)) return;
    this.width = width;
    this.height = height;
    this.camera.aspect = width / height;
    this.fit(this.raf ? this.quality : 1);
    if (this.ready) this.draw(performance.now());
  }

  /** Sizes the canvas's backing pixels, and the points with them. */
  private fit(quality: number) {
    const dpr = Math.max(1, this.options.dpr * quality);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.width, this.height, false);
    const px = (this.height * dpr) / (2 * Math.tan((FOV * Math.PI) / 360));
    this.cloud.material.uniforms.uPx.value = px;
    this.cloud.material.uniforms.uMax.value = 9 * dpr;
    this.spray.material.uniforms.uPx.value = px;
  }

  /** The place in the story the page has scrolled to. */
  to(s: number) {
    if (Math.abs(s - this.target) < 0.0004) return;
    this.target = s;
    this.wake();
  }

  /** The pointer over the stage, from -1 to 1 across and down: the camera leans a little after it. */
  lean(x: number, y: number) {
    this.pointer.tx = x;
    this.pointer.ty = y;
    this.wake();
  }

  /** On screen in a visible tab: only then does anything draw. */
  setRunning(on: boolean) {
    this.running = on;
    if (on) this.wake();
    else if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }

  private wake() {
    this.lastInput = performance.now();
    if (!this.ready || !this.running || this.raf) return;
    this.lastFrame = performance.now();
    this.slow = 0;
    if (this.quality < 1) this.fit(this.quality);
    this.raf = requestAnimationFrame(this.loop);
  }

  private readonly loop = (now: number) => {
    this.raf = 0;
    // A run of frames longer than about 24ms: draw fewer pixels while it moves.
    this.slow = now - this.lastFrame > 24 ? this.slow + 1 : Math.max(0, this.slow - 2);
    if (this.slow > 16 && this.quality * this.options.dpr > 1.05) {
      this.slow = 0;
      this.quality *= 0.75;
      this.fit(this.quality);
    }
    this.draw(now);
    const settled = Math.abs(this.target - this.shown) < 0.0005 && now - this.lastInput > REST_MS;
    if (this.running && !settled) this.raf = requestAnimationFrame(this.loop);
    else if (settled && this.quality < 1) {
      // At rest: one last frame at full resolution.
      this.fit(1);
      this.draw(now);
    }
  };

  /** Draws one place in the story at once, with nothing moving: the still under reduced motion. */
  still(s: number) {
    this.target = this.shown = s;
    this.placed = false;
    if (this.ready) this.draw(performance.now());
  }

  dispose() {
    this.disposed = true;
    this.setRunning(false);
    this.scene.traverse((o) => {
      if (o instanceof Mesh || o instanceof Points) {
        o.geometry.dispose();
        (o.material as ShaderMaterial).dispose();
      }
    });
    this.renderer.dispose();
  }

  /** Where the drone flies at a point of the story, and where it looks. */
  private flight(s: number, out: Vector3, look: Vector3): { spray: number; tethered: number } {
    const orbit = (turn: number, y: number, r = 1) => {
      out.set(Math.sin(turn) * 20.5 * r, y, Math.cos(turn) * 17 * r);
      look.set(0, y - 1, 0);
    };
    const hover = () => {
      out.set(DOCK[0] + 1.5, ROOF_Y + 5.6, DOCK[2] + 1.5);
      look.set(DOCK[0] - 8, ROOF_Y + 5, DOCK[2] - 5);
    };
    const [a, b] = [this.v[8], this.v[9]];
    /** From what `out` holds now to the next place, by k. */
    const blend = (k: number, next: () => void) => {
      a.copy(out);
      b.copy(look);
      next();
      out.lerpVectors(a, out, k);
      look.lerpVectors(b, look, k);
    };
    const falling = (t: number) => orbit(0.62 + t * 5.5, scanY(t) + 1.4);
    if (s < 0) {
      out.set(34, 62, 30);
      look.set(0, 40, 0);
      blend(smooth(s, -0.9, -0.05), () => falling(0));
      return { spray: 0, tethered: 0 };
    }
    if (s < 1) {
      falling(clamp(s / SCAN_ENDS));
      blend(smooth(s, SCAN_ENDS - 0.02, 1), hover);
      return { spray: 0, tethered: smooth(s, 0.98, 1) };
    }
    if (s < 3) {
      const t = cleanTime(s);
      hover();
      if (s < 2) return { spray: 0, tethered: 1 };
      blend(smooth(t, 0, CLEAN.near * 0.9), () => {
        const p = washPath(t);
        out.set(...p.at);
        look.set(p.at[0] > W / 2 ? 0 : p.at[0], p.at[1], p.at[0] > W / 2 ? 0 : D / 2);
      });
      return { spray: smooth(t, CLEAN.near * 0.8, CLEAN.near) * (1 - smooth(t, CLEAN.far - 0.01, CLEAN.far + 0.03)), tethered: 1 };
    }
    const up = rescanBeat(s);
    out.set(...washPath(1).at);
    look.set(0, 2.4, 0);
    blend(smooth(s, 3, 3.08), () => orbit(0.9 + up * 5.9, 1.6 + up * (H + 3)));
    blend(smooth(s, 3.68, 3.86), hover);
    blend(smooth(s, 3.95, 4.2), () => {
      out.set(DOCK[0], ROOF_Y + 1.9, DOCK[2]);
      look.set(DOCK[0] - 8, ROOF_Y + 1.9, DOCK[2] - 5);
    });
    return { spray: 0, tethered: 1 - smooth(s, 3.02, 3.1) + smooth(s, 3.72, 3.86) };
  }

  private draw(now: number) {
    const dt = clamp((now - this.lastFrame) / 1000, 0, 0.05);
    this.lastFrame = now;
    // Easing toward the scroll, and a rest a few seconds after the last input.
    this.shown += (this.target - this.shown) * (1 - Math.exp((-dt * 1000) / CATCH_UP_MS));
    if (Math.abs(this.target - this.shown) < 0.0004) this.shown = this.target;
    this.energy = 1 - smooth(now - this.lastInput, REST_MS * 0.45, REST_MS);
    this.time += dt * this.energy;
    const p = this.pointer;
    const lag = 1 - Math.exp(-dt * 4);
    p.x += (p.tx - p.x) * lag;
    p.y += (p.ty - p.y) * lag;
    const s = this.shown;
    const time = this.time;
    const wide = this.width / this.height > 1.05;

    const model = smooth(s, 1.02, 1.42);
    const clean = cleanTime(s);
    const rescan = rescanBeat(s);
    const fold = clamp((s - 4.04) / 0.42);
    const close = this.view.follow;

    const c = this.cloud.material.uniforms;
    c.uScan.value = s <= 0 ? 0 : scanBeat(s);
    c.uTime.value = time;
    c.uModel.value = model;
    c.uCloud.value = 1 - smooth(fold, 0.05, 0.5);
    c.uStreet.value = (1 - smooth(s, 1, 1.6) * 0.45) * (1 - fold * 0.55);
    const upY = rescanY(s);
    const rising = smooth(s, 3.02, 3.1) * (1 - smooth(rescan, 0.92, 1));
    c.uBandY.value = upY;
    c.uBand.value = rising;

    // The camera, and the drone it follows through the clean.
    const { spray, tethered } = this.flight(s, this.v[0], this.aim);
    if (!this.placed) this.dronePlace.copy(this.v[0]);
    else this.dronePlace.lerp(this.v[0], 1 - Math.exp(-dt * 11));
    const view = shotAt(wide ? WIDE : TALL, s, this.view);
    const az = view.az + Math.sin(time * 0.13) * 0.025 + p.x * 0.07;
    const pol = view.pol - p.y * 0.035;
    const at = this.v[1].set(...view.target);
    at.x = mix(at.x, this.dronePlace.x * 0.86, view.aim);
    at.y = mix(at.y, this.dronePlace.y, view.aim * 0.8);
    this.camera.position.set(at.x + view.dist * Math.sin(pol) * Math.sin(az), at.y + view.dist * Math.cos(pol), at.z + view.dist * Math.sin(pol) * Math.cos(az));
    this.camera.lookAt(at);
    if (wide) this.camera.setViewOffset(this.width, this.height, -this.width * view.shift, 0, this.width, this.height);
    else this.camera.setViewOffset(this.width, this.height, 0, this.height * view.shift, this.width, this.height);
    this.camera.updateMatrixWorld();
    c.uFog.value = Math.max(view.dist - 14, 40);
    c.uNear.value = view.follow;

    const u = this.panes.material.uniforms;
    u.uModel.value = model;
    u.uWash.value = clean > 0 ? clean : -1;
    u.uTime.value = time;
    u.uDebris.value = s >= 3 ? 1 : 0;
    u.uRescanY.value = upY;
    u.uFlow.value = 1 - smooth(s, 2.96, 3.02);
    u.uFold.value = fold;
    const zone = (from: number) => smooth(s, from, from + 0.1) * (1 - smooth(s, from + 0.2, from + 0.42) * 0.86) * (1 - smooth(s, 1.94, 2.06));
    const [north, east, roof, shopfront] = ZONES_FROM;
    (u.uZone.value as Vector4).set(zone(north), zone(east), zone(roof), zone(shopfront));
    // The record fits the free half of a wide stage, or the width of a tall one, where it stands higher the
    // shorter the stage is, clear of the words under it.
    const viewH = 2 * MAP_DEPTH * Math.tan((FOV * Math.PI) / 360);
    const viewW = viewH * (this.width / this.height);
    const cell = wide ? Math.min((viewW * 0.52) / RECORD.cols, (viewH * 0.62) / (RECORD.rows * RECORD.tall)) : (viewW * 0.9) / RECORD.cols;
    const map = u.uMap.value as Vector4;
    map.set(wide ? viewW * -0.022 : 0, wide ? viewH * 0.02 : viewH * 0.4 * Math.max(0, 700 / this.height - 1), cell, MAP_DEPTH);

    const l = this.frame.material.uniforms;
    l.uModel.value = model;
    l.uOn.value = 1 - smooth(fold, 0, 0.4);
    this.frame.visible = model > 0 && l.uOn.value > 0.004;

    const r = this.route.material.uniforms;
    r.uRoute.value = smooth(s, 1.34, 1.98) * 1.02;
    r.uOn.value = smooth(s, 1.32, 1.4) * (1 - smooth(s, 2.0, 2.14));
    this.route.visible = r.uOn.value > 0.004;

    // The scan's light: down for the first scan, up for the second.
    const falling = smooth(s, 0, 0.05) * (1 - smooth(s, SCAN_ENDS - 0.1, SCAN_ENDS));
    const on = falling + rising;
    this.curtain.position.y = s < 2 ? scanY(clamp(s / SCAN_ENDS)) : upY;
    this.curtainMaterial.uniforms.uOn.value = on;
    this.curtain.visible = this.fan.visible = on > 0.004;

    // The drone: nose to its work, leaning a little into its flight, larger from afar so it reads.
    const d = this.drone.group;
    const speed = this.v[2].copy(this.v[0]).sub(this.dronePlace);
    d.position.copy(this.dronePlace);
    d.position.y += Math.sin(time * 1.9) * 0.05;
    const yaw = Math.atan2(this.aim.x - d.position.x, this.aim.z - d.position.z);
    const turn = Math.atan2(Math.sin(yaw - this.yaw), Math.cos(yaw - this.yaw));
    this.yaw += this.placed ? turn * (1 - Math.exp(-dt * 7)) : turn;
    const across = speed.x * Math.cos(this.yaw) - speed.z * Math.sin(this.yaw);
    this.bank += (clamp(-across * 0.22, -0.3, 0.3) - this.bank) * (this.placed ? 1 - Math.exp(-dt * 6) : 1);
    d.rotation.set(0.05 * Math.sin(time * 1.3), this.yaw, this.bank, "YXZ");
    d.scale.setScalar(mix(2.7, 1.5, close));
    d.updateMatrixWorld(true);
    this.placed = true;
    const shown = smooth(s, -0.95, -0.5) * (1 - smooth(s, 4.14, 4.3));
    d.visible = shown > 0.004;
    this.drone.body.uniforms.uOn.value = shown;
    this.drone.rotor.uniforms.uOn.value = shown * (1 - smooth(s, 4.12, 4.2));
    this.drone.rotor.uniforms.uSpin.value = time * 9;
    // Behind the building it is drawn before the front glass, so the glass covers it.
    const inFront = d.position.x > W / 2 || d.position.z > D / 2 || d.position.y > ROOF_Y;
    d.traverse((o) => {
      o.renderOrder = inFront ? 8 : 3;
    });

    if (this.fan.visible) {
      const pos = this.fan.geometry.getAttribute("position") as BufferAttribute;
      const y = this.curtain.position.y;
      const nx = clamp(d.position.x, -W / 2, W / 2);
      const nz = clamp(d.position.z, -D / 2, D / 2);
      const sx = Math.cos(this.yaw) * 8;
      const sz = -Math.sin(this.yaw) * 8;
      pos.setXYZ(0, d.position.x, d.position.y - 0.5, d.position.z);
      pos.setXYZ(1, nx + sx, y, nz + sz);
      pos.setXYZ(2, nx - sx, y, nz - sz);
      pos.needsUpdate = true;
      this.fan.material.uniforms.uOn.value = on * (inFront ? 1 : 0.35);
    }

    const flow = this.spray.material.uniforms;
    flow.uOn.value = spray;
    this.spray.visible = spray > 0.004;
    if (this.spray.visible) {
      const from = d.localToWorld((flow.uFrom.value as Vector3).copy(NOZZLE));
      (flow.uTo.value as Vector3).set(from.x, from.y, D / 2 - 0.05);
      flow.uTime.value = time;
    }
    this.lay(d, tethered * shown);

    this.renderer.render(this.scene, this.camera);
    this.report(s, fold, map);
  }

  /** The tether, from the dock up over the parapet and out to the drone, as a strip turned to the camera. */
  private lay(drone: Group, on: number) {
    const { mesh, position } = this.tether;
    mesh.visible = on > 0.004;
    if (!mesh.visible) return;
    mesh.material.uniforms.uOn.value = on;
    mesh.material.uniforms.uTime.value = this.time;
    const port = drone.localToWorld(this.v[3].copy(PORT));
    const [a, b, c, e] = [this.v[4], this.v[5], this.v[6], this.v[7]];
    a.set(DOCK[0], ROOF_Y + 1.3, DOCK[2]);
    const gx = clamp(port.x, -W / 2 + 0.6, W / 2);
    const gz = clamp(port.z, -D / 2 + 0.6, D / 2);
    const over = port.y < ROOF_Y + 1.6;
    if (over) {
      // Over the parapet at the point nearest the drone, then a slack curve down to it.
      b.set(mix(DOCK[0], gx, 0.7), ROOF_Y + 1.75, mix(DOCK[2], gz, 0.7));
      c.set(gx + Math.sign(port.x - gx) * 0.7, ROOF_Y + 1.3, gz + Math.sign(port.z - gz) * 0.7);
      e.copy(c).lerp(port, 0.55);
      e.x += (port.x - gx) * 0.5;
      e.z += (port.z - gz) * 0.55;
    } else {
      b.copy(a).lerp(port, 0.3);
      b.y = mix(a.y, port.y, 0.2);
      c.copy(a).lerp(port, 0.62);
      c.y = mix(a.y, port.y, 0.5) - 0.4;
      e.copy(a).lerp(port, 0.85);
      e.y = port.y - 0.9;
    }
    const pts = [a, b, c, e, port];
    const eye = this.camera.position;
    const n = TETHER_POINTS;
    const width = mix(0.075, 0.042, this.view.follow);
    let px = 0;
    let py = 0;
    let pz = 0;
    for (let i = 0; i < n; i++) {
      const [x, y, z] = curve(pts, i / (n - 1));
      // The strip's side: across its run and the line of sight.
      const [nx, ny, nz] = curve(pts, Math.min(1, (i + 1) / (n - 1)));
      const tx = i < n - 1 ? nx - x : x - px;
      const ty = i < n - 1 ? ny - y : y - py;
      const tz = i < n - 1 ? nz - z : z - pz;
      const ex = eye.x - x;
      const ey = eye.y - y;
      const ez = eye.z - z;
      let sx = ty * ez - tz * ey;
      let sy = tz * ex - tx * ez;
      let sz = tx * ey - ty * ex;
      const len = Math.hypot(sx, sy, sz) || 1;
      sx = (sx / len) * width;
      sy = (sy / len) * width;
      sz = (sz / len) * width;
      position.set([x - sx, y - sy, z - sz, x + sx, y + sy, z + sz], i * 6);
      px = x;
      py = y;
      pz = z;
    }
    mesh.geometry.getAttribute("position").needsUpdate = true;
  }

  private report(s: number, fold: number, map: Vector4) {
    const { onFrame } = this.options;
    if (!onFrame) return;
    const labels: Reading["labels"] = [];
    const put = (id: LabelId, p: Vector3, on: number) => {
      p.project(this.camera);
      labels.push({ id, x: ((p.x + 1) / 2) * this.width, y: ((1 - p.y) / 2) * this.height, on });
    };
    const gone = 1 - smooth(s, 1.9, 2.02);
    ANCHORS.forEach((anchor, i) => put(anchor.id, this.v[4].set(...anchor.at), smooth(s, ZONES_FROM[i], ZONES_FROM[i] + 0.08) * gone));
    const drawn = smooth(fold, 0.9, 1);
    for (const block of RECORD_BLOCKS) {
      const p = this.v[4].set(map.x + block.x * map.z, map.y + (block.y - 0.35) * map.z * RECORD.tall, -MAP_DEPTH);
      put(`map-${block.face === "N" ? "north" : block.face === "E" ? "east" : "roof"}`, p.applyMatrix4(this.camera.matrixWorld), drawn);
    }
    onFrame({ s, ...storyNumbers(s), labels });
  }
}

const TETHER_POINTS = 56;
const SPRAY_POINTS = 720;
/** How deep in view the record stands. */
const MAP_DEPTH = 30;


/** A point on a smooth curve through the points given (centripetal enough at this spacing). */
function curve(p: Vector3[], t: number): Vec3 {
  const n = p.length - 1;
  const i = Math.min(n - 1, Math.floor(t * n));
  const k = t * n - i;
  const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(n, i + 2)]];
  const f = (w: number, x: number, y: number, z: number) => 0.5 * (2 * x + (y - w) * k + (2 * w - 5 * x + 4 * y - z) * k * k + (3 * x - w - 3 * y + z) * k * k * k);
  return [f(a.x, b.x, c.x, d.x), f(a.y, b.y, c.y, d.y), f(a.z, b.z, c.z, d.z)];
}

function paneGeometry(list: Pane[]): InstancedBufferGeometry {
  const quad = new PlaneGeometry(1, 1);
  const g = new InstancedBufferGeometry();
  g.index = quad.index;
  g.setAttribute("position", quad.getAttribute("position"));
  g.setAttribute("uv", quad.getAttribute("uv"));
  const rnd = seeded(41);
  const put = (name: string, of: (p: Pane) => number[]) => g.setAttribute(name, new InstancedBufferAttribute(new Float32Array(list.flatMap(of)), 4));
  put("iCentre", (p) => [...p.centre, p.zone]);
  put("iAlong", (p) => [...p.along, p.width]);
  put("iUp", (p) => [...p.up, p.height]);
  put("iCell", (p) => [...(p.cell ?? [0, p.floor - FLOORS / 2]), p.cell ? 1 : 0, rnd()]);
  put("iWash", (p) => p.wash);
  put("iFace", (p) => [p.face === "N" ? 0 : p.face === "E" ? 1 : 3, p.u0, p.v0, p.debris]);
  g.instanceCount = list.length;
  return g;
}
