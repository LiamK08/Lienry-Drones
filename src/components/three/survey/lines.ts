import { BufferAttribute, CanvasTexture, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, NoColorSpace, type ShaderMaterial } from "three";

/** x, the ground, z and the height over it. */
export type End = [number, number, number, number];
export type Bit = { a: End; b: End; run: [number, number]; long: [number, number]; kind?: number };

/** A run of straight pieces drawn at one width on the screen. */
export class Line {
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

/** A list the page can forget once the graphics card has it. */
export const once = (list: BufferAttribute) => list.onUpload(function (this: BufferAttribute) {
  (this as { array: unknown }).array = null;
});

/** The marker of the drone as a map shows it, from above: drawn once, on a canvas. */
export function markerArt(): { drone: CanvasTexture; shade: CanvasTexture } {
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
