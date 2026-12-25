import {
  BufferAttribute, BufferGeometry, Color, DepthTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, Matrix4, Mesh, MeshBasicMaterial, MirroredRepeatWrapping, NoColorSpace,
  type Object3D, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Points, Raycaster, RedFormat, Scene, ShaderMaterial, Sphere, Texture, Vector2, Vector3, Vector4, WebGLRenderTarget, WebGLRenderer,
} from "three";
import { landIn, type Built } from "./build";
import { FOV, viewOf, type View } from "./camera";
import { clamp, smooth } from "./ease";
import type { Land } from "./land";
import { Line, markerArt, once, type Bit, type End } from "./lines";
import { hitFlat, type Hit } from "./pick";
import type { Flying, Frame, Kit, Look, Model, Moment, Place } from "./place";
import { makeShaders, type Shaders } from "./shaders";
import type { P2, P3 } from "./shapes";
import { FROM } from "./steps";

/** The colour the 3D view stands on. */
export const VIEW_GROUND = "#1c1c1e";
export type StageOptions = { dpr: number; density: number };

/**
 * One example property from the whole suburb to the clean building: a drawn map, one aerial photo, and over it the
 * ground, the building and the trees as the drone's laps find them. What stands there comes from the scene (`Place`). `show(t)` draws a moment of the story; the stage
 * keeps no clock of its own.
 */
export class Stage {
  private readonly of: Place;
  private readonly options: StageOptions;
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 4, 2600);
  private readonly shared = { uT: { value: 0 }, uRelief: { value: 0 }, uFlat: { value: 0 }, uGrow: { value: 0 }, uSettle: { value: 0 } };
  private readonly view = { value: new Vector2(1, 1) };
  private readonly uPhoto: { value: Texture | null } = { value: null };
  private readonly uCover: { value: Vector4 };
  private readonly glsl: Shaders;
  private readonly sun = { uSun: { value: new Matrix4() }, uShade: { value: null as Texture | null }, uToSun: { value: new Vector3() } };
  private model!: Model;
  private land!: Land;
  private hits!: Float32Array;
  private suburb!: Mesh<BufferGeometry, ShaderMaterial>;
  private ground!: Mesh<BufferGeometry, ShaderMaterial>;
  private patch!: Mesh<BufferGeometry, ShaderMaterial>;
  private garden!: Mesh<BufferGeometry, ShaderMaterial>;
  private points!: Points<BufferGeometry, ShaderMaterial>;
  private lines: Record<"border" | "marks" | "plan" | "trail" | "beams" | "over", Line> | null = null;
  private marker!: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private shade!: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private sunlit: WebGLRenderTarget | null = null;
  private readonly ray = new Raycaster();
  private width = 1;
  private height = 1;
  private ready = false;
  private loading = false;
  private readonly stop = new AbortController();
  private t = 0;
  /** How far the visitor has turned the view, in radians. */
  readonly turned = { az: 0, pol: 0 };

  constructor(canvas: HTMLCanvasElement, of: Place, options: StageOptions) {
    this.of = of;
    this.shared.uFlat.value = of.story.flat;
    this.uCover = { value: new Vector4(of.cover.x0, of.cover.x1, of.cover.z0, of.cover.z1) };
    this.sun.uToSun.value.set(...of.sun);
    this.glsl = makeShaders(of.glsl);
    this.options = { ...options };
    this.canvas = canvas;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, stencil: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(options.dpr);
    this.renderer.setClearColor(new Color().setStyle(VIEW_GROUND, LinearSRGBColorSpace), 1);
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
  }

  /** Makes everything ready to draw. Let go on the way, it stops where it is, lets go of what it has and throws. */
  async load(): Promise<void> {
    this.loading = true;
    try {
      await this.fetch(this.stop.signal);
    } finally {
      this.loading = false;
      if (this.stop.signal.aborted) this.free();
    }
  }
  /** Has the property built beside the page and reads the photo, then compiles the shaders. */
  private async fetch(signal: AbortSignal): Promise<void> {
    const photo = async () => {
      const file = await fetch(this.of.story.photo, { signal });
      if (!file.ok) throw new Error(`No photo: ${file.status}`);
      return createImageBitmap(await file.blob(), { imageOrientation: "flipY", colorSpaceConversion: "none" });
    };
    const [picture, built] = await Promise.all([photo(), this.of.build(this.options.density, signal)]);
    signal.throwIfAborted();
    const texture = new Texture(picture);
    // Once on the graphics card, the page needs no copy of its own.
    texture.onUpdate = () => picture.close();
    texture.flipY = false;
    texture.colorSpace = NoColorSpace;
    texture.wrapS = texture.wrapT = MirroredRepeatWrapping;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
    this.uPhoto.value = texture;
    this.land = landIn(built);
    this.hits = built.hits;
    this.make(built);
    await new Promise<void>((done) => setTimeout(done, 0));
    signal.throwIfAborted();
    await this.model.lit?.(signal);
    signal.throwIfAborted();
    await this.renderer.compileAsync(this.scene, this.camera);
    signal.throwIfAborted();
    this.ready = true;
    this.warm();
  }

  /** Draws everything there is once, in a corner, so no step waits for its points or its marks to reach the graphics card. */
  private warm() {
    this.show(this.t);
    const hidden: Object3D[] = [];
    this.scene.traverse((o) => {
      if (o.visible) return;
      hidden.push(o);
      o.visible = true;
    });
    this.renderer.setScissor(0, 0, 8, 8);
    this.renderer.setScissorTest(true);
    this.renderer.setViewport(0, 0, 8, 8);
    this.renderer.render(this.scene, this.camera);
    this.renderer.setViewport(0, 0, this.width, this.height);
    this.renderer.setScissorTest(false);
    for (const o of hidden) o.visible = false;
    this.show(this.t);
  }

  private add(object: Object3D, order: number) {
    object.renderOrder = order;
    object.frustumCulled = false;
    this.scene.add(object);
  }

  private make(built: Built) {
    const { shared, land, glsl, of } = this;
    const { flight, border: edge, flat: FLAT } = of.story;
    const value = <T>(value: T) => ({ value });
    const ink = (hex: string) => ({ value: new Color().setStyle(hex, LinearSRGBColorSpace) });
    const shape = (parts: Record<string, [ArrayLike<number>, number]>) => {
      const g = new BufferGeometry();
      for (const [name, [list, size]] of Object.entries(parts)) g.setAttribute(name, once(new BufferAttribute(list as Float32Array, size)));
      // Nothing is left out for being out of view, so nobody measures it.
      g.boundingSphere = new Sphere();
      return g;
    };

    this.suburb = new Mesh(shape({ position: [built.suburb.position, 3], aInk: [built.suburb.colour, 3] }), new ShaderMaterial({ side: DoubleSide, depthTest: false, depthWrite: false, uniforms: { uFlat: shared.uFlat, uOn: value(1), uGround: ink(VIEW_GROUND) }, vertexShader: glsl.mapVertex, fragmentShader: glsl.mapFragment }));
    this.add(this.suburb, 0);

    const photo = { uPhoto: this.uPhoto, uCover: this.uCover };
    const { garden } = built;
    const gg = shape({ position: [garden.position, 3], aStand: [garden.stand, 4], aCore: [garden.core, 3], aOut: [garden.out, 3] });
    gg.setIndex(once(new BufferAttribute(garden.index, 1)));
    this.garden = new Mesh(gg, new ShaderMaterial({ side: DoubleSide, uniforms: { ...shared, ...photo, ...this.sun, uDeep: value(0.6) }, vertexShader: glsl.leafVertex, fragmentShader: glsl.leafFragment }));

    const g = shape({ position: [built.mesh.position, 3], aSeen: [built.mesh.seen, 1], aEdge: [built.mesh.edge, 1] });
    g.setIndex(once(new BufferAttribute(built.mesh.index, 1)));
    this.ground = new Mesh(g, new ShaderMaterial({ transparent: true, uniforms: { ...shared, ...photo, ...this.sun, uC: value(-1), uFade: value(0), uAround: value(0.55), uDim: value(0), uShow: value(1), uRim: value(1), uClean: value(0), uFirst: value(new Vector3(flight.middle[0], flight.middle[1], flight.first)), uJoin: value(0) }, vertexShader: glsl.landVertex, fragmentShader: glsl.landFragment }));
    this.add(this.ground, 2);

    const spots = built.marks.patch;
    const corners = spots.length / 4;
    const at = new Float32Array(corners * 3);
    const when = new Float32Array(corners * 2);
    for (let i = 0; i < corners; i++) {
      at.set([spots[i * 4], 0, spots[i * 4 + 1]], i * 3);
      when.set([spots[i * 4 + 2], spots[i * 4 + 3]], i * 2);
    }
    this.patch = new Mesh(shape({ position: [at, 3], aWhen: [when, 2] }), new ShaderMaterial({ side: DoubleSide, transparent: true, depthTest: false, depthWrite: false, uniforms: { uFlat: shared.uFlat, uPhoto: this.uPhoto, uCover: this.uCover, uD: value(0), uOn: value(0) }, vertexShader: glsl.patchVertex, fragmentShader: glsl.patchFragment }));
    this.add(this.patch, 3);

    const { cloud } = built;
    this.points = new Points(shape({ position: [cloud.position, 3], aInfo: [cloud.info, 4] }), new ShaderMaterial({ uniforms: { ...shared, ...photo, uPx: value(1), uMax: value(9), uSize: value(this.options.density < 1 ? 1.25 : 1) }, vertexShader: glsl.pointVertex, fragmentShader: glsl.pointFragment }));
    this.add(this.points, 4);

    // The border, draped over the ground.
    const border: Bit[] = edge.sides.flatMap(({ a: [x, z], b: [nx, nz] }, i) => {
      const n = Math.ceil(Math.hypot(nx - x, nz - z) / 1.5);
      const [t0, t1] = edge.runs[i];
      return Array.from({ length: n }, (_, k): Bit => {
        const [a, b] = [k / n, (k + 1) / n].map((s): End => [x + (nx - x) * s, land.at(x + (nx - x) * s, z + (nz - z) * s), z + (nz - z) * s, 0.25]);
        return { a, b, run: [t0 + ((t1 - t0) * k) / n, t0 + ((t1 - t0) * (k + 1)) / n], long: [0, 0] };
      });
    });
    const marks: Bit[] = [];
    for (let i = 0, l = built.marks.line; i < l.length; i += 7) marks.push({ a: [l[i], FLAT, l[i + 1], 0.3], b: [l[i + 2], FLAT, l[i + 3], 0.3], run: [l[i + 4], l[i + 5]], long: [0, 0], kind: l[i + 6] });
    const path: Kit["path"] = (points) => {
      let flown = 0;
      return points.slice(1).map((p, i): Bit => {
        const o = points[i];
        const l = Math.hypot(p.x - o.x, p.z - o.z);
        flown += l;
        return { a: [o.x, flight.base, o.z, o.h], b: [p.x, flight.base, p.z, p.h], run: [o.t, p.t], long: [flown - l, flown] };
      });
    };
    const laps = path(flight.way());
    const spare = (n: number): Bit[] => Array.from({ length: n }, () => ({ a: [0, 0, 0, 0], b: [0, 0, 0, 0], run: [0, 0], long: [0, 0] }));
    const line: Kit["line"] = (bits, hex, wide, order, more = {}) => {
      const made = new Line(bits, new ShaderMaterial({
        transparent: true, depthWrite: false, depthTest: !more.over, side: DoubleSide,
        uniforms: { ...shared, ...(more.own ? { uT: value(0) } : null), uView: this.view, uWide: value(wide), uInk: ink(hex), uOn: value(1), uDash: value(more.dash ?? 0), uTrail: value(more.trail ?? 0), uKinds: value(more.kinds ? 1 : 0) },
        vertexShader: glsl.lineVertex, fragmentShader: glsl.lineFragment,
      }));
      this.add(made.mesh, order);
      return made;
    };
    /** A trail so long that it never fades: the line only draws itself. */
    const drawn = { own: true, trail: 1000 };
    this.lines = {
      marks: line(marks, "#ffffff", 2, 5, { ...drawn, kinds: true, over: true }),
      border: line(border, PICK, 2.25, 5, drawn),
      plan: line(laps.slice(0, laps.length / flight.laps), "#ffffff", 1.25, 6, { dash: 2.4 }),
      trail: line(laps, "#ffffff", 1.75, 7, { trail: 3.2 }),
      beams: line(spare(BEAMS), "#ffffff", 1, 8),
      over: line(spare(96), "#ffffff", 2.25, 10, { over: true }),
    };

    const art = markerArt();
    const flat = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.shade = new Mesh(flat, new MeshBasicMaterial({ map: art.shade, transparent: true, depthWrite: false, opacity: 0.4 }));
    this.add(this.shade, 6);
    this.marker = new Mesh(flat, new MeshBasicMaterial({ map: art.drone, transparent: true, depthWrite: false }));
    this.add(this.marker, 12);

    const kit: Kit = { renderer: this.renderer, land, density: this.options.density, glsl, shared, photo, sun: this.sun, add: (o, order) => this.add(o, order), shape, line, path };
    this.model = of.model(kit, built);
    this.add(this.garden, 1);
    this.shadows([...this.model.shadows, new Mesh(gg)]);
  }

  /** The shadows the photo's own sun throws over what stands there: drawn once, from the sun. */
  private shadows(casters: Mesh[]) {
    const { middle: at, half, far, deep } = this.of.sunlit;
    const eye = new OrthographicCamera(-half, half, half, -half, 1, deep);
    const middle = new Vector3(...at);
    eye.position.copy(middle).add(this.sun.uToSun.value.clone().multiplyScalar(far));
    eye.lookAt(middle);
    eye.updateMatrixWorld();
    this.sun.uSun.value.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
    const side = Math.min(2048, this.renderer.capabilities.maxTextureSize);
    this.sunlit = new WebGLRenderTarget(side, side, { format: RedFormat, depthTexture: new DepthTexture(side, side) });
    const scene = new Scene();
    const flat = new ShaderMaterial({ side: DoubleSide, uniforms: { uSun: this.sun.uSun }, vertexShader: this.glsl.shadeVertex, fragmentShader: this.glsl.shadeFragment });
    for (const cast of casters) {
      cast.material = flat;
      cast.frustumCulled = false;
      scene.add(cast);
    }
    this.renderer.setRenderTarget(this.sunlit);
    this.renderer.render(scene, eye);
    this.renderer.setRenderTarget(null);
    this.sun.uShade.value = this.sunlit.depthTexture;
    flat.dispose();
  }

  resize(width: number, height: number) {
    if (!width || !height) return;
    this.width = width;
    this.height = height;
    this.renderer.setSize(width, height, false);
    if (this.ready) this.show(this.t);
  }

  /** Draws fewer pixels from the next picture on: it wipes the one that is there. */
  ease() {
    const next = this.options.dpr > 1.5 ? 1.5 : this.options.dpr > 1.15 ? 1.15 : 0;
    if (!next) return;
    this.options.dpr = next;
    this.renderer.setPixelRatio(next);
  }

  /** Draws the story at a moment, in seconds. */
  show(t: number) {
    this.t = t;
    if (!this.ready) return;
    const { story } = this.of;
    const view = viewOf(story, t, this.width / this.height);
    view.az += this.turned.az * view.tilt;
    view.pol = clamp(view.pol + this.turned.pol * view.tilt, 0.0012, 1.36);
    const clean = t - FROM.clean;
    this.draw(view, { find: t, outline: t - FROM.outline, detect: t - FROM.detect, scan: t - FROM.scan, clean, heat: smooth(clean, ...story.dirty), drone: 42, lines: true }, this.width, this.height);
  }

  /** One picture of the clean for the pack, drawn into a small canvas of its own; the view has to be drawn again after it. `drone`: how wide its marker is, or 0. */
  picture(into: HTMLCanvasElement, view: Look, clean: number, heat: number, drone: number) {
    if (!this.ready) return;
    const { dpr } = this.options;
    const wide = Math.min(this.of.fine ?? 1, this.canvas.width / into.width, this.canvas.height / into.height);
    const [w, h] = [Math.floor(into.width * wide), Math.floor(into.height * wide)];
    this.renderer.setViewport(0, 0, w / dpr, h / dpr);
    this.draw({ ...view, sx: 0, sy: 0, tilt: 1 }, { find: 99, outline: 99, detect: 99, scan: 99, clean, heat, drone, lines: drone > 0 }, w / dpr, h / dpr);
    into.getContext("2d")!.drawImage(this.canvas, 0, this.canvas.height - h, w, h, 0, 0, into.width, into.height);
    this.renderer.setViewport(0, 0, this.width, this.height);
  }

  private draw(view: View, m: Moment, width: number, height: number) {
    const lines = this.lines!;
    const { dpr } = this.options;
    const { camera } = this;
    const at = new Vector3(view.x, view.y, view.z);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] -= view.sx;
    camera.projectionMatrix.elements[9] -= view.sy;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.position.set(at.x + view.dist * Math.sin(view.pol) * Math.sin(view.az), at.y + view.dist * Math.cos(view.pol), at.z + view.dist * Math.sin(view.pol) * Math.cos(view.az));
    camera.lookAt(at);
    camera.updateMatrixWorld();

    const k = view.tilt;
    const relief = smooth(k, 0, 0.72);
    const settle = clamp((m.clean - this.of.settle[0]) / (this.of.settle[1] - this.of.settle[0]));
    this.shared.uT.value = m.scan;
    this.shared.uRelief.value = relief;
    this.shared.uGrow.value = smooth(m.scan, ...this.of.grow);
    this.shared.uSettle.value = settle;
    // A small picture has finer lines, as if it were seen from further off.
    const fine = Math.min(1, height / this.height);
    this.view.value.set(width / fine, height / fine);
    const px = (height * dpr) / (2 * Math.tan((FOV * Math.PI) / 360));

    this.suburb.material.uniforms.uOn.value = 1 - smooth(k, 0.02, 0.3);
    this.suburb.visible = k < 0.3;
    const land = this.ground.material.uniforms;
    land.uC.value = m.clean;
    land.uFade.value = smooth(k, 0.08, 0.8);
    land.uShow.value = smooth(m.find, 1.45, 2.85);
    land.uRim.value = 1 - smooth(k, 0, 0.1);
    land.uClean.value = smooth(m.clean, 0, 1.4);
    land.uJoin.value = smooth(m.scan, this.round - 0.8, this.round + 0.5);
    land.uDim.value = 0.86 * smooth(m.detect, 0, 0.4) * (1 - smooth(m.scan, -0.15, 0.55));
    const found = smooth(m.detect, 0, 0.1) * (1 - smooth(m.scan, -0.15, 0.5));
    this.patch.visible = found > 0.004;
    this.patch.material.uniforms.uD.value = m.detect;
    this.patch.material.uniforms.uOn.value = found;
    lines.marks.uniforms.uT.value = m.detect;
    lines.marks.on = found;

    this.garden.visible = m.scan > 0.5;
    this.points.visible = m.scan > 0.5 && settle < 1;
    this.points.material.uniforms.uPx.value = px;
    this.points.material.uniforms.uMax.value = 7 * dpr;

    lines.border.uniforms.uT.value = m.outline;
    (lines.border.uniforms.uInk.value as Color).setStyle(PICK, LinearSRGBColorSpace).lerp(WHITE, smooth(m.detect, -0.1, 0.4));
    lines.border.on = (1 - 0.4 * smooth(m.detect, 0, 0.4) * (1 - smooth(m.scan, -0.1, 0.6))) * (0.95 - 0.35 * k) * (m.outline > 0 ? 1 : 0) * (1 - 0.45 * smooth(m.clean, 0, 1));
    lines.over.mesh.visible = m.lines && this.ring > 0;

    const frame: Frame = { view, k, relief, settle, px, dpr, eye: camera };
    this.model.show(m, frame);
    this.fly(m, frame);
    this.renderer.render(this.scene, camera);
  }

  private fly(m: Moment, frame: Frame) {
    const { relief, k, px, dpr } = frame;
    const { flight, flat, wash } = this.of.story;
    const [sx, sy, sz] = this.of.sun;
    const lines = this.lines!;
    const lie = (y: number) => flat + (y - flat) * relief;
    const washing = this.model.washing(m);
    let at: Flying | null = washing;
    if (!at) {
      const drone = flight.droneAt(m.scan);
      at = { x: drone.at[0], h: drone.at[1], z: drone.at[2], heading: drone.heading };
    }
    const { x, h, z, heading } = at;
    const y = lie(flight.base) + h;
    const mark = this.of.marker(k);
    const seen = smooth(m.scan, -0.35, 0.05) * (1 - smooth(m.clean, wash[1] + 1.5, wash[1] + 2));
    // One size on the screen in every view, like a mark on a map.
    const size = (this.camera.position.distanceTo(new Vector3(x, y, z)) * m.drone * dpr) / px;
    this.marker.visible = this.shade.visible = m.drone > 0 && m.scan > -0.35 && mark > 0;
    this.marker.material.opacity = seen * mark;
    this.marker.position.set(x, y + 0.4, z);
    this.marker.rotation.set(0, -heading, 0, "YXZ");
    this.marker.scale.setScalar(size);
    const under = washing ? this.model.under?.(x, z) : undefined;
    const slant: P2 = [sx / sy, sz / sy];
    const foot = under ?? lie(this.land.at(x - slant[0] * h, z - slant[1] * h));
    const drop = y - foot;
    this.shade.position.set(x - slant[0] * drop, foot + 0.5, z - slant[1] * drop);
    this.shade.material.depthTest = under === undefined;
    this.shade.rotation.copy(this.marker.rotation);
    this.shade.scale.setScalar(size * 0.92);
    // Round the property the photo is gone in 3D, and the shadow with it.
    this.shade.material.opacity = 0.4 * this.marker.material.opacity * (1 - smooth(k, 0.08, 0.5) * smooth(this.of.edgeAt(this.shade.position.x, this.shade.position.z), -2, 5));

    const on = m.lines ? 1 : 0;
    const t = m.scan;
    lines.plan.on = on * 0.42 * smooth(t, 0.1, 0.7) * (1 - smooth(t, 3.2, 4.6));
    lines.trail.on = on * 0.85 * (1 - smooth(t, flight.fly[1] + 0.2, flight.fly[1] + 1.8));
    this.beam(x, h, z, t, on * 0.2 * smooth(t, flight.fly[0] - 0.05, flight.fly[0] + 0.35) * (1 - smooth(t, flight.fly[1] - 0.1, flight.fly[1] + 0.4)));
    this.model.fly?.(m, frame, { ...at, y, seen });
  }

  /** The LiDAR's light: a few thin lines from the drone to what it is finding this moment. */
  private beam(x: number, h: number, z: number, t: number, on: number) {
    const { beams } = this.lines!;
    beams.on = on;
    if (on < 0.004) return;
    const n = this.hits.length / 5;
    let [a, b] = [0, n];
    while (a < b) {
      const m = (a + b) >> 1;
      if (this.hits[m * 5] < t) a = m + 1;
      else b = m;
    }
    for (let i = 0; i < BEAMS; i++) {
      const at = Math.min(n - 1, a + i) * 5;
      beams.put(i, [x, this.of.story.flight.base, z, h], [this.hits[at + 1], this.hits[at + 2], this.hits[at + 3], this.hits[at + 4] * this.of.beam]);
    }
    beams.changed();
  }

  /* ---- what a visitor does with it ---- */

  /** Where a place on the block is on the view, in CSS pixels. */
  place(x: number, z: number): P2 {
    return this.point([x, this.land.at(x, z), z]);
  }

  /** The same for a place in the air. */
  point([x, y, z]: P3): P2 {
    const p = new Vector3(x, this.of.story.flat + (y - this.of.story.flat) * this.shared.uRelief.value, z).project(this.camera);
    return [((p.x + 1) / 2) * this.width, ((1 - p.y) / 2) * this.height];
  }

  /** When the first lap closes. */
  private get round() {
    return this.of.story.flight.whenFlown(1);
  }
  private ring = 0;
  /** What lies under a place on the view, its outline drawn; or nothing, and none. */
  over(px: number, py: number): Hit | null {
    if (!this.ready) return null;
    this.ray.setFromCamera(new Vector2((px / this.width) * 2 - 1, 1 - (py / this.height) * 2), this.camera);
    const { origin, direction } = this.ray.ray;
    const [from, way] = [origin.toArray() as P3, direction.toArray() as P3];
    const flat = this.shared.uRelief.value < 0.02;
    const { flat: level, items, border } = this.of.story;
    const s = (level - from[1]) / way[1];
    const hit = flat ? hitFlat([from[0] + way[0] * s, from[2] + way[2] * s], this.t, { items, trees: this.of.trees, border, flat: level }) : this.shared.uGrow.value > 0.98 ? this.of.over(from, way, (x, z) => this.land.at(x, z), this.t) : null;
    this.outline(hit?.ring ?? []);
    return hit;
  }
  outline(ring: P3[]) {
    const { over } = this.lines!;
    const { flat } = this.of.story;
    const n = Math.min(96, ring.length);
    this.ring = n;
    for (let i = 0; i < n; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % n]];
      over.put(i, [a[0], flat, a[2], a[1] - flat + 0.12], [b[0], flat, b[2], b[1] - flat + 0.12]);
    }
    over.count(n);
    over.changed();
  }

  /** Lets everything go, the graphics card's memory with it. A load that is under way stops first. */
  dispose() {
    this.stop.abort();
    if (!this.loading) this.free();
  }
  private free() {
    this.ready = false;
    this.scene.traverse((o) => {
      if (o instanceof Mesh || o instanceof Points) {
        o.geometry.dispose();
        const m = o.material as ShaderMaterial | MeshBasicMaterial;
        if ("map" in m) m.map?.dispose();
        m.dispose();
      }
    });
    this.model?.dispose?.();
    this.uPhoto.value?.dispose();
    this.sunlit?.depthTexture?.dispose();
    this.sunlit?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

/** The colour of a line being drawn on the map, and of water. */
const PICK = "#3ddfe0";
const WHITE = new Color(1, 1, 1);
const BEAMS = 34;
