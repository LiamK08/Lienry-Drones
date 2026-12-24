import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, DataTexture, DepthTexture, DoubleSide, DynamicDrawUsage, ImageBitmapLoader, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter,
  LinearMipmapLinearFilter, LinearSRGBColorSpace, Matrix4, Mesh, MeshBasicMaterial, MirroredRepeatWrapping, NoColorSpace, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Points, Raycaster, RedFormat, Scene, ShaderMaterial, Texture, Vector2,
  Vector3, Vector4, WebGLRenderTarget, WebGLRenderer,
} from "three";
import type { Built } from "./build";
import { FLAT, FOV, viewAt, type View } from "./camera";
import { Land } from "./cloud";
import { CELLS, DIRTY, FROM as TILES, ROUTE, SCORES, SETTLE, STRIPS, STRIP_FROM, TILE, WASH, WIDE, holdAt, roofAt, toU, toV, washAt } from "./dirt";
import { clamp, smooth } from "./ease";
import { FIRST, MIDDLE, droneAt, trackPoints, whenFlown } from "./flight";
import { hitFlat, hitSolid, type Hit } from "./pick";
import * as glsl from "./shaders";
import { BLOCK, PAD, PHOTO, SUN, edgeAt, type P2, type P3 } from "./site";
import { FROM, sideRun } from "./story";

/** The colour the 3D view stands on. */
export const VIEW_GROUND = "#1c1c1e";
/** What the scan has found stands up out of the photo while the view tilts, in the scan's own seconds. */
const GROW: [number, number] = [3.5, 7.3];

export type StageOptions = { dpr: number; density: number; photo: string };

/** When the first lap closes. */
const ROUND = whenFlown(1);

/** A moment of the story as each step's own clock has it. */
type Moment = { find: number; outline: number; detect: number; scan: number; clean: number; heat: number; /** How wide the drone's marker is, in pixels. */ drone: number; lines: boolean };

/**
 * The example property from the whole suburb to the clean roof: a drawn map, one aerial photo, and over it the
 * ground, the roofs and the trees as the drone's laps find them. `show(t)` draws a moment of the story; the stage
 * keeps no clock of its own.
 */
export class HouseStage {
  private readonly options: StageOptions;
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 4, 2600);
  private readonly shared = { uT: { value: 0 }, uRelief: { value: 0 }, uFlat: { value: FLAT }, uGrow: { value: 0 }, uSettle: { value: 0 } };
  private readonly view = { value: new Vector2(1, 1) };
  private readonly uPhoto: { value: Texture | null } = { value: null };
  private readonly uCover = { value: new Vector4(PHOTO.x0, PHOTO.x1, PHOTO.z0, PHOTO.z1) };
  private readonly uSun = { value: new Matrix4() };
  private land!: Land;
  private hits!: Float32Array;
  private suburb!: Mesh<BufferGeometry, ShaderMaterial>;
  private ground!: Mesh<BufferGeometry, ShaderMaterial>;
  private patch!: Mesh<BufferGeometry, ShaderMaterial>;
  private bodies!: Mesh<BufferGeometry, ShaderMaterial>;
  private garden!: Mesh<BufferGeometry, ShaderMaterial>;
  private points!: Points<BufferGeometry, ShaderMaterial>;
  private lines: Record<"border" | "marks" | "plan" | "trail" | "beams" | "route" | "flown" | "jet" | "over", Line> | null = null;
  private marker!: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private shade!: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private sunlit: WebGLRenderTarget | null = null;
  private readonly ray = new Raycaster();
  private width = 1;
  private height = 1;
  private ready = false;
  private disposed = false;
  private t = 0;
  /** How far the visitor has turned the view, in radians. */
  readonly turned = { az: 0, pol: 0 };

  constructor(canvas: HTMLCanvasElement, options: StageOptions) {
    this.options = { ...options };
    this.canvas = canvas;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, stencil: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(options.dpr);
    this.renderer.setClearColor(new Color().setStyle(VIEW_GROUND, LinearSRGBColorSpace), 1);
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
  }

  /** Has the property built beside the page and reads the photo, then compiles the shaders. */
  async load(): Promise<void> {
    const loader = new ImageBitmapLoader();
    loader.setOptions({ imageOrientation: "flipY", colorSpaceConversion: "none" });
    const [picture, built] = await Promise.all([loader.loadAsync(this.options.photo), beside(this.options.density)]);
    if (this.disposed) return;
    const texture = new Texture(picture);
    texture.flipY = false;
    texture.colorSpace = NoColorSpace;
    texture.wrapS = texture.wrapT = MirroredRepeatWrapping;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
    this.uPhoto.value = texture;
    this.land = new Land(built.land.xs, built.land.zs, built.land.y);
    this.hits = built.hits;
    this.make(built);
    await new Promise<void>((done) => setTimeout(done, 0));
    if (this.disposed) return;
    await this.renderer.compileAsync(this.scene, this.camera);
    if (this.disposed) return;
    this.ready = true;
    this.show(this.t);
  }

  private add(object: Mesh | Points, order: number) {
    object.renderOrder = order;
    object.frustumCulled = false;
    this.scene.add(object);
  }

  private make(built: Built) {
    const { shared, land } = this;
    const value = <T>(value: T) => ({ value });
    const ink = (hex: string) => ({ value: new Color().setStyle(hex, LinearSRGBColorSpace) });
    const shape = (parts: Record<string, [Float32Array, number]>) => {
      const g = new BufferGeometry();
      for (const [name, [list, size]] of Object.entries(parts)) g.setAttribute(name, new BufferAttribute(list, size));
      return g;
    };

    this.suburb = new Mesh(shape({ position: [built.suburb.position, 3], aInk: [built.suburb.colour, 3] }), new ShaderMaterial({ side: DoubleSide, depthTest: false, depthWrite: false, uniforms: { uFlat: shared.uFlat, uOn: value(1), uGround: ink(VIEW_GROUND) }, vertexShader: glsl.mapVertex, fragmentShader: glsl.mapFragment }));
    this.add(this.suburb, 0);

    const { bodies } = built;
    const bg = shape({ position: [bodies.position, 3], aStand: [bodies.stand, 4], aFace: [bodies.face, 2] });
    const { garden } = built;
    const gg = shape({ position: [garden.position, 3], aStand: [garden.stand, 4], aCore: [garden.core, 3], aOut: [garden.out, 3] });
    gg.setIndex(new BufferAttribute(garden.index, 1));
    this.sun(bg, gg);
    const score = new DataTexture(SCORES, CELLS, CELLS, RedFormat);
    score.minFilter = score.magFilter = LinearFilter;
    score.needsUpdate = true;
    this.bodies = new Mesh(bg, new ShaderMaterial({
      side: DoubleSide, defines: { STRIPS },
      uniforms: {
        ...shared, uPhoto: this.uPhoto, uCover: this.uCover, uDeep: value(0.6), uSun: this.uSun, uShade: value(this.sunlit!.depthTexture), uC: value(-1), uHeat: value(0), uScore: value(score),
        uRoute: value(ROUTE.map((r) => new Vector4(...r.v, ...r.t))), uStrip: value(new Vector2(STRIP_FROM, WIDE)), uTiles: value(new Vector4(TILES.u, TILES.v, TILE, CELLS)),
      },
      vertexShader: glsl.bodyVertex, fragmentShader: glsl.bodyFragment, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
    }));
    this.add(this.bodies, 1);
    this.garden = new Mesh(gg, new ShaderMaterial({
      side: DoubleSide, uniforms: { ...shared, uPhoto: this.uPhoto, uCover: this.uCover, uDeep: value(0.6), uSun: this.uSun, uShade: value(this.sunlit!.depthTexture), uToSun: value(new Vector3(...SUN)) },
      vertexShader: glsl.leafVertex, fragmentShader: glsl.leafFragment,
    }));
    this.add(this.garden, 1);

    const g = shape({ position: [built.mesh.position, 3], aSeen: [built.mesh.seen, 1], aEdge: [built.mesh.edge, 1] });
    g.setIndex(new BufferAttribute(built.mesh.index, 1));
    this.ground = new Mesh(g, new ShaderMaterial({ transparent: true, uniforms: { ...shared, uPhoto: this.uPhoto, uCover: this.uCover, uFade: value(0), uAround: value(0.55), uDim: value(0), uShow: value(1), uRim: value(1), uClean: value(0), uFirst: value(new Vector3(MIDDLE[0], MIDDLE[1], FIRST)), uJoin: value(0) }, vertexShader: glsl.landVertex, fragmentShader: glsl.landFragment }));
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
    this.points = new Points(shape({ position: [cloud.position, 3], aInfo: [cloud.info, 4] }), new ShaderMaterial({ uniforms: { ...shared, uPhoto: this.uPhoto, uCover: this.uCover, uPx: value(1), uMax: value(9), uSize: value(this.options.density < 1 ? 1.25 : 1) }, vertexShader: glsl.pointVertex, fragmentShader: glsl.pointFragment }));
    this.add(this.points, 4);

    // The border, draped over the ground.
    const border: Bit[] = BLOCK.flatMap(([x, z], i) => {
      const [nx, nz] = BLOCK[(i + 1) % BLOCK.length];
      const n = Math.ceil(Math.hypot(nx - x, nz - z) / 1.5);
      const [t0, t1] = sideRun(i);
      return Array.from({ length: n }, (_, k): Bit => {
        const [a, b] = [k / n, (k + 1) / n].map((s): End => [x + (nx - x) * s, land.at(x + (nx - x) * s, z + (nz - z) * s), z + (nz - z) * s, 0.25]);
        return { a, b, run: [t0 + ((t1 - t0) * k) / n, t0 + ((t1 - t0) * (k + 1)) / n], long: [0, 0] };
      });
    });
    const marks: Bit[] = [];
    for (let i = 0, l = built.marks.line; i < l.length; i += 7) marks.push({ a: [l[i], FLAT, l[i + 1], 0.3], b: [l[i + 2], FLAT, l[i + 3], 0.3], run: [l[i + 4], l[i + 5]], long: [0, 0], kind: l[i + 6] });
    const path = (points: { x: number; h: number; z: number; t: number }[]) => {
      let flown = 0;
      return points.slice(1).map((p, i): Bit => {
        const o = points[i];
        const l = Math.hypot(p.x - o.x, p.z - o.z);
        flown += l;
        return { a: [o.x, PAD[1], o.z, o.h], b: [p.x, PAD[1], p.z, p.h], run: [o.t, p.t], long: [flown - l, flown] };
      });
    };
    const laps = path(trackPoints());
    const route = path(Array.from({ length: 321 }, (_, i) => {
      const t = WASH[0] + ((WASH[1] - WASH[0]) * i) / 320;
      const [x, z] = washAt(t);
      return { x, z, h: holdAt(t) - 1.1 - PAD[1], t };
    }));
    const spare = (n: number): Bit[] => Array.from({ length: n }, () => ({ a: [0, 0, 0, 0], b: [0, 0, 0, 0], run: [0, 0], long: [0, 0] }));
    const line = (bits: Bit[], hex: string, wide: number, order: number, more: { dash?: number; trail?: number; own?: boolean; kinds?: boolean; over?: boolean } = {}) => {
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
      plan: line(laps.slice(0, laps.length / 2), "#ffffff", 1.25, 6, { dash: 2.4 }),
      trail: line(laps, "#ffffff", 1.75, 7, { trail: 3.2 }),
      beams: line(spare(BEAMS), "#ffffff", 1, 8),
      route: line(route, "#ffffff", 1.25, 6, { dash: 1.5, over: true }),
      flown: line(route, WATER, 2.25, 7, { ...drawn, over: true }),
      jet: line(spare(JETS), "#d9effc", 1.25, 8),
      over: line(spare(96), "#ffffff", 2.25, 10, { over: true }),
    };

    const art = markerArt();
    const flat = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.shade = new Mesh(flat, new MeshBasicMaterial({ map: art.shade, transparent: true, depthWrite: false, opacity: 0.4 }));
    this.add(this.shade, 6);
    this.marker = new Mesh(flat, new MeshBasicMaterial({ map: art.drone, transparent: true, depthWrite: false }));
    this.add(this.marker, 12);
  }

  /** The shadows the photo's own sun throws over the houses: drawn once, from the sun. */
  private sun(...shapes: BufferGeometry[]) {
    const eye = new OrthographicCamera(-58, 58, 58, -58, 1, 320);
    const middle = new Vector3(0, 26, -4);
    eye.position.copy(middle).add(new Vector3(...SUN).multiplyScalar(150));
    eye.lookAt(middle);
    eye.updateMatrixWorld();
    this.uSun.value.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
    const side = Math.min(2048, this.renderer.capabilities.maxTextureSize);
    this.sunlit = new WebGLRenderTarget(side, side, { depthTexture: new DepthTexture(side, side) });
    const scene = new Scene();
    const flat = new ShaderMaterial({ side: DoubleSide, uniforms: { uSun: this.uSun }, vertexShader: glsl.shadeVertex, fragmentShader: glsl.shadeFragment });
    for (const shape of shapes) {
      const cast = new Mesh(shape, flat);
      cast.frustumCulled = false;
      scene.add(cast);
    }
    this.renderer.setRenderTarget(this.sunlit);
    this.renderer.render(scene, eye);
    this.renderer.setRenderTarget(null);
    flat.dispose();
  }

  resize(width: number, height: number) {
    if (!width || !height) return;
    this.width = width;
    this.height = height;
    this.renderer.setSize(width, height, false);
    if (this.ready) this.show(this.t);
  }

  /** Draws fewer pixels from now on. False when there is nothing left to give. */
  ease(): boolean {
    const next = this.options.dpr > 1.5 ? 1.5 : this.options.dpr > 1.15 ? 1.15 : 0;
    if (!next) return false;
    this.options.dpr = next;
    this.renderer.setPixelRatio(next);
    this.renderer.setSize(this.width, this.height, false);
    return true;
  }

  /** Draws the story at a moment, in seconds. */
  show(t: number) {
    this.t = t;
    if (!this.ready) return;
    const view = viewAt(t, this.width / this.height);
    view.az += this.turned.az * view.tilt;
    view.pol = clamp(view.pol + this.turned.pol * view.tilt, 0.0012, 1.36);
    const clean = t - FROM.clean;
    this.draw(view, { find: t, outline: t - FROM.outline, detect: t - FROM.detect, scan: t - FROM.scan, clean, heat: smooth(clean, ...DIRTY), drone: 42, lines: true }, this.width, this.height);
  }

  /** One picture of the clean for the pack, drawn into a small canvas of its own. `drone`: how wide its marker is, or 0. */
  picture(into: HTMLCanvasElement, view: Omit<View, "tilt" | "sx" | "sy">, clean: number, heat: number, drone: number) {
    if (!this.ready) return;
    const { dpr } = this.options;
    const wide = Math.min(1, this.canvas.width / into.width, this.canvas.height / into.height);
    const [w, h] = [Math.floor(into.width * wide), Math.floor(into.height * wide)];
    this.renderer.setViewport(0, 0, w / dpr, h / dpr);
    this.draw({ ...view, sx: 0, sy: 0, tilt: 1 }, { find: 99, outline: 99, detect: 99, scan: 99, clean, heat, drone, lines: drone > 0 }, w / dpr, h / dpr);
    into.getContext("2d")!.drawImage(this.canvas, 0, this.canvas.height - h, w, h, 0, 0, into.width, into.height);
    this.renderer.setViewport(0, 0, this.width, this.height);
    this.show(this.t);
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
    const settle = clamp((m.clean - SETTLE[0]) / (SETTLE[1] - SETTLE[0]));
    this.shared.uT.value = m.scan;
    this.shared.uRelief.value = relief;
    this.shared.uGrow.value = smooth(m.scan, ...GROW);
    this.shared.uSettle.value = settle;
    this.view.value.set(width, height);
    const px = (height * dpr) / (2 * Math.tan((FOV * Math.PI) / 360));

    this.suburb.material.uniforms.uOn.value = 1 - smooth(k, 0.02, 0.3);
    this.suburb.visible = k < 0.3;
    const land = this.ground.material.uniforms;
    land.uFade.value = smooth(k, 0.08, 0.8);
    land.uShow.value = smooth(m.find, 1.45, 2.85);
    land.uRim.value = 1 - smooth(k, 0, 0.1);
    land.uClean.value = smooth(m.clean, 0, 1.4);
    land.uJoin.value = smooth(m.scan, ROUND - 0.8, ROUND + 0.5);
    land.uDim.value = 0.86 * smooth(m.detect, 0, 0.4) * (1 - smooth(m.scan, -0.15, 0.55));
    const found = smooth(m.detect, 0, 0.1) * (1 - smooth(m.scan, -0.15, 0.5));
    this.patch.visible = found > 0.004;
    this.patch.material.uniforms.uD.value = m.detect;
    this.patch.material.uniforms.uOn.value = found;
    lines.marks.uniforms.uT.value = m.detect;
    lines.marks.on = found;

    this.bodies.visible = this.garden.visible = m.scan > 0.5;
    this.points.visible = m.scan > 0.5 && settle < 1;
    this.points.material.uniforms.uPx.value = px;
    this.points.material.uniforms.uMax.value = 7 * dpr;
    const wash = this.bodies.material.uniforms;
    wash.uC.value = m.clean;
    wash.uHeat.value = m.heat;

    lines.border.uniforms.uT.value = m.outline;
    (lines.border.uniforms.uInk.value as Color).setStyle(PICK, LinearSRGBColorSpace).lerp(WHITE, smooth(m.detect, -0.1, 0.4));
    lines.border.on = (1 - 0.4 * smooth(m.detect, 0, 0.4) * (1 - smooth(m.scan, -0.1, 0.6))) * (0.95 - 0.35 * k) * (m.outline > 0 ? 1 : 0) * (1 - 0.45 * smooth(m.clean, 0, 1));
    lines.over.mesh.visible = m.lines && this.ring > 0;

    this.fly(m, relief, k, px, dpr);
    this.renderer.render(this.scene, camera);
  }

  private fly(m: Moment, relief: number, k: number, px: number, dpr: number) {
    const lines = this.lines!;
    const lie = (y: number) => FLAT + (y - FLAT) * relief;
    const washing = m.clean > 1.2;
    let [x, h, z] = [0, 0, 0];
    let heading = 0;
    if (washing) {
      // Up from the court to the first strip, along the route, and home again.
      const [a, b] = [washAt(m.clean), [PAD[0], PAD[2]] as P2];
      const away = smooth(m.clean, WASH[0] - 0.85, WASH[0]) * (1 - smooth(m.clean, WASH[1] + 0.05, WASH[1] + 1.25));
      const up = smooth(m.clean, WASH[0] - 0.9, WASH[0] - 0.35) * (1 - smooth(m.clean, WASH[1] + 0.6, WASH[1] + 1.45));
      [x, z] = [b[0] + (a[0] - b[0]) * away, b[1] + (a[1] - b[1]) * away];
      h = (holdAt(m.clean) + 1.2 * (1 - away) - PAD[1]) * up;
      heading = -Math.PI * 0.75;
    } else {
      const drone = droneAt(m.scan);
      [x, h, z] = drone.at;
      heading = drone.heading;
    }
    const y = lie(PAD[1]) + h;
    // One size on the screen in every view, like a mark on a map.
    const size = (this.camera.position.distanceTo(new Vector3(x, y, z)) * m.drone * dpr) / px;
    this.marker.visible = this.shade.visible = m.drone > 0 && m.scan > -0.35;
    this.marker.material.opacity = smooth(m.scan, -0.35, 0.05) * (1 - smooth(m.clean, WASH[1] + 1.5, WASH[1] + 2));
    this.marker.position.set(x, y + 0.4, z);
    this.marker.rotation.set(0, -heading, 0, "YXZ");
    this.marker.scale.setScalar(size);
    const under = washing ? roofAt(x, z)?.y : undefined;
    const slant: P2 = [SUN[0] / SUN[1], SUN[2] / SUN[1]];
    const foot = under ?? lie(this.land.at(x - slant[0] * h, z - slant[1] * h));
    const drop = y - foot;
    this.shade.position.set(x - slant[0] * drop, foot + 0.5, z - slant[1] * drop);
    this.shade.material.depthTest = under === undefined;
    this.shade.rotation.copy(this.marker.rotation);
    this.shade.scale.setScalar(size * 0.92);
    // Round the property the photo is gone in 3D, and the shadow with it.
    this.shade.material.opacity = 0.4 * this.marker.material.opacity * (1 - smooth(k, 0.08, 0.5) * smooth(edgeAt(this.shade.position.x, this.shade.position.z), -2, 5));

    const on = m.lines ? 1 : 0;
    const t = m.scan;
    lines.plan.on = on * 0.42 * smooth(t, 0.1, 0.7) * (1 - smooth(t, 3.2, 4.6));
    lines.trail.on = on * 0.85 * (1 - smooth(t, 8, 9.6));
    this.beam(x, h, z, t, on * 0.2 * smooth(t, 0.9, 1.3) * (1 - smooth(t, 7.7, 8.2)));
    const flying = smooth(m.clean, WASH[0], WASH[0] + 0.05) * (1 - smooth(m.clean, WASH[1] - 0.04, WASH[1]));
    lines.route.on = on * 0.6 * smooth(m.clean, DIRTY[1] - 0.1, DIRTY[1] + 0.3) * (1 - smooth(m.clean, WASH[1], WASH[1] + 0.6));
    lines.flown.uniforms.uT.value = m.clean;
    lines.flown.on = on * 0.9 * (1 - smooth(m.clean, WASH[1] + 0.1, WASH[1] + 0.8));
    this.spray(x, h, z, 0.5 * flying * (m.drone ? 1 : 0));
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
      beams.put(i, [x, PAD[1], z, h], [this.hits[at + 1], this.hits[at + 2], this.hits[at + 3], this.hits[at + 4] * 0.2]);
    }
    beams.changed();
  }

  /** The water: a flat fan from the drone across the strip under it. */
  private spray(x: number, h: number, z: number, on: number) {
    const { jet } = this.lines!;
    jet.on = on;
    if (on < 0.004) return;
    const [u, v] = [toU(x, z), toV(x, z)];
    for (let i = 0; i < JETS; i++) {
      const to = u + (i / (JETS - 1) - 0.5) * WIDE * 0.94;
      const [bx, bz] = [(to - v) * Math.SQRT1_2, (to + v) * Math.SQRT1_2];
      const roof = roofAt(bx, bz)?.y;
      jet.put(i, [x, PAD[1], z, h - 0.2], [bx, PAD[1], bz, roof === undefined ? h - 0.2 : roof - PAD[1] + 0.05]);
    }
    jet.changed();
  }

  /* ---- what a visitor does with it ---- */

  /** Where a place on the block is on the view, in CSS pixels. */
  place(x: number, z: number): P2 {
    return this.point([x, this.land.at(x, z), z]);
  }

  /** The same for a place in the air. */
  point([x, y, z]: P3): P2 {
    const p = new Vector3(x, FLAT + (y - FLAT) * this.shared.uRelief.value, z).project(this.camera);
    return [((p.x + 1) / 2) * this.width, ((1 - p.y) / 2) * this.height];
  }

  private ring = 0;
  /** What lies under a place on the view, its outline drawn; or nothing, and none. */
  over(px: number, py: number): Hit | null {
    if (!this.ready) return null;
    this.ray.setFromCamera(new Vector2((px / this.width) * 2 - 1, 1 - (py / this.height) * 2), this.camera);
    const { origin, direction } = this.ray.ray;
    const [from, way] = [origin.toArray() as P3, direction.toArray() as P3];
    const flat = this.shared.uRelief.value < 0.02;
    const s = (FLAT - from[1]) / way[1];
    const hit = flat ? hitFlat([from[0] + way[0] * s, from[2] + way[2] * s], this.t) : this.shared.uGrow.value > 0.98 ? hitSolid(from, way, (x, z) => this.land.at(x, z), this.t) : null;
    this.outline(hit?.ring ?? []);
    return hit;
  }
  outline(ring: P3[]) {
    const { over } = this.lines!;
    const n = Math.min(96, ring.length);
    this.ring = n;
    for (let i = 0; i < n; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % n]];
      over.put(i, [a[0], FLAT, a[2], a[1] - FLAT + 0.12], [b[0], FLAT, b[2], b[1] - FLAT + 0.12]);
    }
    over.count(n);
    over.changed();
  }

  dispose() {
    this.disposed = true;
    this.scene.traverse((o) => {
      if (o instanceof Mesh || o instanceof Points) {
        o.geometry.dispose();
        const m = o.material as ShaderMaterial | MeshBasicMaterial;
        if ("map" in m) m.map?.dispose();
        if ("uniforms" in m) (m.uniforms.uScore?.value as Texture | undefined)?.dispose();
        m.dispose();
      }
    });
    this.uPhoto.value?.dispose();
    this.sunlit?.depthTexture?.dispose();
    this.sunlit?.dispose();
    this.renderer.dispose();
  }
}

/** The colour of a line being drawn on the map, and of water. */
const PICK = "#3ddfe0";
const WATER = "#4ea3e0";
const WHITE = new Color(1, 1, 1);
const BEAMS = 34;
const JETS = 11;

/** Builds the property in a worker; in the page itself where there is none. */
async function beside(density: number): Promise<Built> {
  try {
    return await new Promise<Built>((done, failed) => {
      const worker = new Worker(new URL("./house.worker.ts", import.meta.url), { type: "module" });
      worker.onmessage = (e: MessageEvent<Built>) => {
        done(e.data);
        worker.terminate();
      };
      worker.onerror = (e) => {
        worker.terminate();
        failed(e);
      };
      worker.postMessage(density);
    });
  } catch {
    return (await import("./build")).build(density);
  }
}

type End = [number, number, number, number];
type Bit = { a: End; b: End; run: [number, number]; long: [number, number]; kind?: number };

/** A run of straight pieces drawn at one width on the screen. */
class Line {
  readonly mesh: Mesh<InstancedBufferGeometry, ShaderMaterial>;
  private readonly a: InstancedBufferAttribute;
  private readonly b: InstancedBufferAttribute;
  constructor(bits: Bit[], material: ShaderMaterial) {
    const g = new InstancedBufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array([0, -0.5, 0, 1, -0.5, 0, 1, 0.5, 0, 0, 0.5, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const pack = (of: (b: Bit) => number[], size: number) => new InstancedBufferAttribute(new Float32Array(bits.flatMap(of)), size);
    this.a = pack((b) => b.a, 4);
    this.b = pack((b) => b.b, 4);
    this.a.setUsage(DynamicDrawUsage);
    this.b.setUsage(DynamicDrawUsage);
    g.setAttribute("aA", this.a);
    g.setAttribute("aB", this.b);
    g.setAttribute("aRun", pack((b) => b.run, 2));
    g.setAttribute("aLong", pack((b) => b.long, 2));
    g.setAttribute("aKind", pack((b) => [b.kind ?? 0], 1));
    g.instanceCount = bits.length;
    this.mesh = new Mesh(g, material);
  }
  get uniforms() {
    return this.mesh.material.uniforms;
  }
  set on(v: number) {
    this.mesh.material.uniforms.uOn.value = v;
    this.mesh.visible = v > 0.004;
  }
  put(i: number, a: End, b: End) {
    this.a.set(a, i * 4);
    this.b.set(b, i * 4);
  }
  /** Draws only the first few pieces. */
  count(n: number) {
    this.mesh.geometry.instanceCount = n;
  }
  changed() {
    this.a.needsUpdate = true;
    this.b.needsUpdate = true;
  }
}

/** The marker of the drone as a map shows it, from above: drawn once, on a canvas. */
function markerArt(): { drone: CanvasTexture; shade: CanvasTexture } {
  const paint = (body: string, line: string, disc: string, soft: number) => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    g.translate(128, 128);
    if (soft) g.filter = `blur(${soft}px)`;
    const arms = [[-62, -62], [62, -62], [-62, 62], [62, 62]];
    for (const pass of [0, 1]) {
      g.lineCap = "round";
      g.strokeStyle = pass ? body : line;
      g.lineWidth = pass ? 15 : 29;
      g.beginPath();
      for (const [x, y] of arms) { g.moveTo(0, 0); g.lineTo(x, y); }
      g.stroke();
      for (const [x, y] of arms) {
        g.beginPath();
        g.arc(x, y, 36, 0, Math.PI * 2);
        if (pass) { g.fillStyle = disc; g.fill(); }
        g.lineWidth = pass ? 9 : 23;
        g.stroke();
      }
      g.beginPath();
      g.roundRect(-22, -40, 44, 74, 18);
      g.lineWidth = 14;
      if (!pass) g.stroke();
      g.fillStyle = pass ? body : line;
      g.fill();
    }
    const t = new CanvasTexture(c);
    t.colorSpace = NoColorSpace;
    t.anisotropy = 8;
    return t;
  };
  return { drone: paint("#ffffff", "rgba(17,18,20,0.92)", "rgba(255,255,255,0.28)", 0), shade: paint("#000000", "#000000", "#000000", 5) };
}
