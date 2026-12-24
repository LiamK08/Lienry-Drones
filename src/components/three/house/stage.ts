import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, DynamicDrawUsage, ImageBitmapLoader, InstancedBufferAttribute, InstancedBufferGeometry,
  LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, Mesh, MeshBasicMaterial, NoColorSpace, PerspectiveCamera, PlaneGeometry, Points, Scene, ShaderMaterial, Texture, Vector2, Vector3, Vector4, WebGLRenderer,
} from "three";
import { Land, buildBodies, buildCloud, type Cloud } from "./cloud";
import { SCAN_S, droneAt, glide, seenAt, smooth, trackPoints } from "./flight";
import * as glsl from "./shaders";
import { BLOCK, PAD, PHOTO, SUN, edgeAt } from "./site";

const FOV = 26;
/** The colour the 3D view stands on. */
export const VIEW_GROUND = "#1c1c1e";
/** The height that lies still while the land takes its shape. */
const FLAT = 26.5;

type Shot = { x: number; z: number; y: number; dist: number; pol: number; az: number };
/** The map before the flight, and the view the camera arrives at. */
const SHOTS: Record<"wide" | "tall", { map: Shot; model: Shot }> = {
  wide: { map: { x: 6, z: 1.2, y: FLAT, dist: 240, pol: 0.0012, az: 0 }, model: { x: 8.4, z: -9.2, y: 26, dist: 117, pol: 1.02, az: 0.96 } },
  tall: { map: { x: 2.5, z: -5, y: FLAT, dist: 196, pol: 0.0012, az: 0 }, model: { x: 2.4, z: -3.4, y: 26, dist: 152, pol: 0.95, az: 0.94 } },
};
/** The one camera move, in the scan's own seconds. */
const MOVE: [number, number] = [1.35, 7.7];
/** What the scan has found stands up out of the photo while the view tilts. */
const GROW: [number, number] = [3.5, 7.3];

export type StageReading = { t: number; /** Points found so far. */ points: number; /** How far the view is turned from north, in degrees. */ turn: number; /** How much of the move from map to 3D is made. */ tilt: number; /** CSS pixels in ten metres, while it is a map. */ ten: number };

export type StageOptions = { dpr: number; density: number; photo: string; onFrame?: (reading: StageReading) => void };

/**
 * The scan of the example property: one aerial photo, and over it the ground, the roofs and the trees as the
 * drone's laps find them. `show(t)` draws a moment of it; the stage keeps no clock of its own.
 */
export class HouseStage {
  private readonly options: StageOptions;
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 4, 900);
  private readonly shared = { uT: { value: 0 }, uRelief: { value: 0 }, uFlat: { value: FLAT }, uGrow: { value: 0 } };
  private readonly view = { value: new Vector2(1, 1) };
  private readonly uPhoto: { value: Texture | null } = { value: null };
  private readonly uCover = { value: new Vector4(PHOTO.x0, PHOTO.x1, PHOTO.z0, PHOTO.z1) };
  private land!: Land;
  private cloud!: Cloud;
  private ground!: Mesh<BufferGeometry, ShaderMaterial>;
  private points!: Points<BufferGeometry, ShaderMaterial>;
  private lines: { border: Line; plan: Line; trail: Line; beams: Line } | null = null;
  private marker!: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private shade!: Mesh<PlaneGeometry, MeshBasicMaterial>;
  /** Some of the points in the order they are seen: where the beams go. */
  private hits: Float32Array = new Float32Array(0);
  private width = 1;
  private height = 1;
  private ready = false;
  private disposed = false;
  private t = 0;

  constructor(canvas: HTMLCanvasElement, options: StageOptions) {
    this.options = options;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, stencil: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(options.dpr);
    this.renderer.setClearColor(new Color().setStyle(VIEW_GROUND, LinearSRGBColorSpace), 1);
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
  }

  /** Reads the photo and builds the property a part at a time between frames, then compiles the shaders. */
  async load(): Promise<void> {
    const breathe = () => new Promise<void>((done) => setTimeout(done, 0));
    const loader = new ImageBitmapLoader();
    loader.setOptions({ imageOrientation: "flipY", colorSpaceConversion: "none" });
    const picture = loader.loadAsync(this.options.photo);
    await breathe();
    this.land = new Land(this.options.density < 1 ? 0.8 : 0.55);
    await breathe();
    this.cloud = buildCloud(this.land, this.options.density);
    await breathe();
    const texture = new Texture(await picture);
    if (this.disposed) return texture.dispose();
    texture.flipY = false;
    texture.colorSpace = NoColorSpace;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
    this.uPhoto.value = texture;
    this.build();
    await breathe();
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

  private build() {
    const { land, cloud, shared } = this;
    const value = (value: number) => ({ value });
    const ink = (hex: string) => ({ value: new Color().setStyle(hex, LinearSRGBColorSpace) });

    const bodies = buildBodies(land);
    const bg = new BufferGeometry();
    bg.setAttribute("position", new BufferAttribute(bodies.position, 3));
    bg.setAttribute("aStand", new BufferAttribute(bodies.stand, 4));
    this.add(new Mesh(bg, new ShaderMaterial({ side: DoubleSide, uniforms: { ...shared, uPhoto: this.uPhoto, uCover: this.uCover, uDeep: value(0.6) }, vertexShader: glsl.bodyVertex, fragmentShader: glsl.bodyFragment, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })), 1);

    const g = landGeometry(land);
    this.ground = new Mesh(g, new ShaderMaterial({ uniforms: { ...shared, uPhoto: this.uPhoto, uCover: this.uCover, uFade: value(0), uAround: value(0.55), uCovered: value(1), uGround: ink(VIEW_GROUND) }, vertexShader: glsl.landVertex, fragmentShader: glsl.landFragment }));
    this.add(this.ground, 2);

    const pg = new BufferGeometry();
    pg.setAttribute("position", new BufferAttribute(cloud.position, 3));
    pg.setAttribute("aInfo", new BufferAttribute(cloud.info, 4));
    this.points = new Points(pg, new ShaderMaterial({ uniforms: { ...shared, uPhoto: this.uPhoto, uCover: this.uCover, uPx: value(1), uMax: value(9), uSize: value(this.options.density < 1 ? 1.25 : 1) }, vertexShader: glsl.pointVertex, fragmentShader: glsl.pointFragment }));
    this.add(this.points, 4);

    // The border, draped over the ground.
    const border: Bit[] = [];
    let along = 0;
    BLOCK.forEach(([x, z], i) => {
      const [nx, nz] = BLOCK[(i + 1) % BLOCK.length];
      const l = Math.hypot(nx - x, nz - z);
      const n = Math.ceil(l / 1.5);
      for (let k = 0; k < n; k++) {
        const [a, b] = [k / n, (k + 1) / n].map((s) => [x + (nx - x) * s, z + (nz - z) * s]);
        border.push({ a: [a[0], land.at(a[0], a[1]), a[1], 0.25], b: [b[0], land.at(b[0], b[1]), b[1], 0.25], run: [0, 0], long: [along + (l * k) / n, along + (l * (k + 1)) / n] });
      }
      along += l;
    });
    const track = trackPoints();
    let flown = 0;
    const path: Bit[] = track.slice(1).map((p, i) => {
      const o = track[i];
      const l = Math.hypot(p.x - o.x, p.z - o.z);
      const bit: Bit = { a: [o.x, PAD[1], o.z, o.h], b: [p.x, PAD[1], p.z, p.h], run: [o.t, p.t], long: [flown, flown + l] };
      flown += l;
      return bit;
    });
    const line = (bits: Bit[], hex: string, wide: number, extra: { dash?: number; trail?: number; order: number }) => {
      const made = new Line(bits, new ShaderMaterial({
        transparent: true, depthWrite: false, side: DoubleSide,
        uniforms: { ...shared, uView: this.view, uWide: value(wide), uInk: ink(hex), uOn: value(1), uDash: value(extra.dash ?? 0), uTrail: value(extra.trail ?? 0) },
        vertexShader: glsl.lineVertex, fragmentShader: glsl.lineFragment,
      }));
      this.add(made.mesh, extra.order);
      return made;
    };
    this.lines = {
      border: line(border, "#ffffff", 2, { order: 3 }),
      plan: line(path.slice(0, path.length / 2), "#ffffff", 1.25, { dash: 2.4, order: 5 }),
      trail: line(path, "#ffffff", 1.75, { trail: 3.2, order: 6 }),
      beams: line(Array.from({ length: BEAMS }, () => ({ a: [0, 0, 0, 0], b: [0, 0, 0, 0], run: [0, 0], long: [0, 0] })), "#ffffff", 1, { order: 7 }),
    };
    this.hits = pickHits(cloud);

    const art = markerArt();
    const flat = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.shade = new Mesh(flat, new MeshBasicMaterial({ map: art.shade, transparent: true, depthWrite: false, opacity: 0.4 }));
    this.add(this.shade, 5);
    this.marker = new Mesh(flat, new MeshBasicMaterial({ map: art.drone, transparent: true, depthWrite: false }));
    this.add(this.marker, 9);
  }

  resize(width: number, height: number) {
    if (!width || !height) return;
    this.width = width;
    this.height = height;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    if (this.ready) this.show(this.t);
  }

  /** Draws the scan at a moment, in seconds. */
  show(t: number) {
    this.t = t;
    if (!this.ready || !this.lines) return;
    const { dpr, onFrame } = this.options;
    const shot = SHOTS[this.width / this.height > 1.1 ? "wide" : "tall"];
    const k = glide(t, ...MOVE);
    const mix = (a: number, b: number, s = k) => a + (b - a) * s;
    const { map, model } = shot;
    // After it has arrived the view drifts on round the house, picking up as the move runs out.
    const drift = 0.028 * Math.max(0, t - 6.2) * smooth(t, 6.2, 9);
    const az = mix(map.az, model.az) + drift;
    const pol = mix(map.pol, model.pol);
    const dist = Math.exp(mix(Math.log(map.dist), Math.log(model.dist))) * (1 - 0.07 * smooth(t, 6.6, 12.6));
    const at = new Vector3(mix(map.x, model.x), mix(map.y, model.y) - 3.2 * smooth(t, 7.6, 11.4), mix(map.z, model.z));
    this.camera.position.set(at.x + dist * Math.sin(pol) * Math.sin(az), at.y + dist * Math.cos(pol), at.z + dist * Math.sin(pol) * Math.cos(az));
    this.camera.lookAt(at);
    this.camera.updateMatrixWorld();

    const relief = smooth(k, 0, 0.72);
    this.shared.uT.value = t;
    this.shared.uRelief.value = relief;
    this.shared.uGrow.value = smooth(t, ...GROW);
    this.view.value.set(this.width, this.height);
    const px = (this.height * dpr) / (2 * Math.tan((FOV * Math.PI) / 360));
    this.points.material.uniforms.uPx.value = px;
    this.points.material.uniforms.uMax.value = 7 * dpr;
    this.ground.material.uniforms.uFade.value = smooth(k, 0.08, 0.8);

    const lie = (y: number) => FLAT + (y - FLAT) * relief;
    const drone = droneAt(t);
    const [x, h, z] = drone.at;
    const y = lie(PAD[1]) + h;
    // One size on the screen in every view, like a mark on a map.
    const size = (this.camera.position.distanceTo(new Vector3(x, y, z)) * 42 * dpr) / px;
    this.marker.position.set(x, y + 0.4, z);
    this.marker.rotation.set(0, -drone.heading, 0, "YXZ");
    this.marker.scale.setScalar(size);
    const land = this.land.at(x - (SUN[0] / SUN[1]) * h, z - (SUN[2] / SUN[1]) * h);
    const drop = lie(PAD[1]) + h - lie(land);
    this.shade.position.set(x - (SUN[0] / SUN[1]) * drop, lie(land) + 0.5, z - (SUN[2] / SUN[1]) * drop);
    this.shade.rotation.copy(this.marker.rotation);
    this.shade.scale.setScalar(size * 0.92);
    // Round the property the photo is gone in 3D, and the shadow with it.
    this.shade.material.opacity = 0.4 * (1 - smooth(k, 0.08, 0.5) * smooth(edgeAt(this.shade.position.x, this.shade.position.z), -2, 5));

    const flying = smooth(t, 0.9, 1.3) * (1 - smooth(t, 7.7, 8.2));
    this.lines.plan.on = 0.42 * smooth(t, 0.1, 0.7) * (1 - smooth(t, 3.2, 4.6));
    this.lines.trail.on = 0.85 * (1 - smooth(t, 8, 9.6));
    this.lines.border.on = mix(0.95, 0.6);
    this.beam(x, h, z, t, 0.2 * flying);

    this.renderer.render(this.scene, this.camera);
    onFrame?.({ t, points: before(this.cloud.order, t), turn: (az * 180) / Math.PI, tilt: k, ten: (px / dpr / dist) * 10 });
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

  dispose() {
    this.disposed = true;
    this.scene.traverse((o) => {
      if (o instanceof Mesh || o instanceof Points) {
        o.geometry.dispose();
        const m = o.material as ShaderMaterial | MeshBasicMaterial;
        if ("map" in m) m.map?.dispose();
        m.dispose();
      }
    });
    this.uPhoto.value?.dispose();
    this.renderer.dispose();
  }
}

export { SCAN_S };

const BEAMS = 34;

type End = [number, number, number, number];
type Bit = { a: End; b: End; run: [number, number]; long: [number, number] };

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
    g.instanceCount = bits.length;
    this.mesh = new Mesh(g, material);
  }
  set on(v: number) {
    this.mesh.material.uniforms.uOn.value = v;
    this.mesh.visible = v > 0.004;
  }
  put(i: number, a: End, b: End) {
    this.a.set(a, i * 4);
    this.b.set(b, i * 4);
  }
  changed() {
    this.a.needsUpdate = true;
    this.b.needsUpdate = true;
  }
}

/** How many of the sorted times have passed. */
function before(order: Float32Array, t: number): number {
  let [a, b] = [0, order.length];
  while (a < b) {
    const m = (a + b) >> 1;
    if (order[m] <= t) a = m + 1;
    else b = m;
  }
  return a;
}

/** One point in forty of what stands up, with its time, in order: [time, x, ground, z, height]. */
function pickHits(cloud: Cloud): Float32Array {
  const list: number[][] = [];
  for (let i = 0; i < cloud.count; i += 41) list.push([cloud.info[i * 4 + 1] + (cloud.info[i * 4 + 3] % 1) * 0.3, cloud.position[i * 3], cloud.position[i * 3 + 1], cloud.position[i * 3 + 2], cloud.info[i * 4]]);
  list.sort((p, q) => p[0] - q[0]);
  return new Float32Array(list.flat());
}

function landGeometry(land: Land): BufferGeometry {
  const [cols, rows] = [land.xs.length, land.zs.length];
  const n = cols * rows;
  const position = new Float32Array(n * 3);
  const seen = new Float32Array(n);
  const edge = new Float32Array(n);
  const steep = new Float32Array(n);
  const index = new Uint32Array((cols - 1) * (rows - 1) * 6);
  let w = 0;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      const x = land.xs[i];
      const z = land.zs[j];
      position.set([x, land.y[k], z], k * 3);
      seen[k] = seenAt(x, z, 0);
      // The rocks and the water show further out than the neighbours do.
      edge[k] = edgeAt(x, z) * (land.y[k] < 3 ? 0.4 : land.y[k] < 6 ? 0.7 : 1);
      steep[k] = edge[k] < 1 ? Math.min(1, Math.max(0, (land.steep(x, z) - 0.6) / 0.9)) : 0;
      if (!i || !j) continue;
      // Each square is halved along its more level diagonal, so a step in the ground keeps a clean edge.
      const [a, b, c, d] = [k - cols - 1, k - cols, k - 1, k];
      const level = Math.abs(land.y[a] - land.y[d]) < Math.abs(land.y[b] - land.y[c]);
      index.set(level ? [a, c, d, a, d, b] : [a, c, b, b, c, d], w++ * 6);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(position, 3));
  g.setAttribute("aSeen", new BufferAttribute(seen, 1));
  g.setAttribute("aEdge", new BufferAttribute(edge, 1));
  g.setAttribute("aSteep", new BufferAttribute(steep, 1));
  g.setIndex(new BufferAttribute(index, 1));
  return g;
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
