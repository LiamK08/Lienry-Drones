import type { P2, P3 } from "./shapes";

/** A flat patch: from a corner along two ways, cut into `n` pieces each. It faces `up` × `along`. */
export type Patch = { o: P3; e: P3; f: P3; n: [number, number]; mat: number; side: number; floor: number; seed: number; /** How many points the scan leaves on it, 1 for a wall. */ dense: number };

/** How far a patch laps its neighbours. */
const LAP = 0.0025;

export type Mesh3 = { position: Float32Array; normal: Int8Array; look: Uint8Array; seen: Float32Array; /** Where each corner's daylight is measured: a little off its face, toward the middle of it. */ probe: Float32Array; index: Uint32Array };
/** A patch's own way out. */
export function facing({ e, f }: Pick<Patch, "e" | "f">): P3 {
  const n: P3 = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
  const l = Math.hypot(...n);
  return [n[0] / l, n[1] / l, n[2] / l];
}

/** The patches as one mesh. `world`: from their own frame; `seenAt`: when the scan finds a place on one of them. */
export function meshOf(patches: readonly Patch[], world: (u: number, v: number) => P2, seenAt: (x: number, y: number, z: number, patch: Patch) => number): Mesh3 {
  const count = patches.reduce((s, p) => s + (p.n[0] + 1) * (p.n[1] + 1), 0);
  const faces = patches.reduce((s, p) => s + p.n[0] * p.n[1], 0);
  const [position, normal, look, seen, probe, index] = [new Float32Array(count * 3), new Int8Array(count * 4), new Uint8Array(count * 4), new Float32Array(count), new Float32Array(count * 3), new Uint32Array(faces * 6)];
  let k = 0;
  let w = 0;
  for (const p of patches) {
    const [ni, nj] = p.n;
    const n = facing(p);
    // Each patch laps its neighbours by a hair, so no light shows through where their pieces do not line up.
    const [li, lj] = [LAP / Math.hypot(...p.e), LAP / Math.hypot(...p.f)];
    for (let i = 0; i <= ni; i++) {
      for (let j = 0; j <= nj; j++) {
        const [si, sj] = [i / ni + (i === ni ? li : i ? 0 : -li), j / nj + (j === nj ? lj : j ? 0 : -lj)];
        const at = [0, 1, 2].map((a) => p.o[a] + p.e[a] * si + p.f[a] * sj);
        // Off the face, and in from its edges.
        const [pi, pj] = [Math.min(Math.max(i / ni, 0.07 / Math.hypot(...p.e)), 1 - 0.07 / Math.hypot(...p.e)), Math.min(Math.max(j / nj, 0.07 / Math.hypot(...p.f)), 1 - 0.07 / Math.hypot(...p.f))].map((s) => (s > 0 && s < 1 ? s : 0.5));
        const off = [0, 1, 2].map((a) => p.o[a] + p.e[a] * pi + p.f[a] * pj + n[a] * 0.06);
        const [x, z] = world(at[0], at[2]);
        const [bx, bz] = world(off[0], off[2]);
        position.set([x, at[1], z], k * 3);
        probe.set([bx, off[1], bz], k * 3);
        normal.set([n[0] * 127, n[1] * 127, n[2] * 127, 0], k * 4);
        look.set([p.mat, p.side, p.floor, p.seed], k * 4);
        seen[k] = seenAt(x, at[1], z, p);
        if (i && j) {
          index.set([k - nj - 2, k, k - nj - 1, k - nj - 2, k - 1, k], w);
          w += 6;
        }
        k++;
      }
    }
  }
  return { position, normal, look, seen, probe, index };
}
