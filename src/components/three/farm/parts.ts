import type { Patch } from "../survey/patches";
import { beam, box, buildTrailer, less, stand, times } from "../survey/trailer";
import { PANEL, POWER, TABLE, TABLES, TRAILER, groundAt, placeOn, type Table } from "./site";

/** What each solid part is made of, for the shader and for its points. */
export const MAT = { rim: 0, back: 1, steel: 2, cabinet: 3, louvre: 4, slab: 5, rubber: 6, board: 7, hose: 8, battery: 9, plate: 10, pump: 11, hub: 12 } as const;

/* ---- the tables ---- */

const POSTS = 8;
/** One table without its glass: the panels' frames and backs, four purlins on eight frames, each on two posts. */
function table(t: Table, seed: number): Patch[] {
  const at = (along: number, up: number, off = 0) => placeOn(t, along, up, off);
  const e = less(at(TABLE.long, 0), at(0, 0));
  const way = times(e, 1 / TABLE.long);
  const up = less(at(0, 1), at(0, 0));
  const out = less(at(0, 0, 1), at(0, 0));
  const list = box(at(0, 0, -0.035), e, times(out, 0.035), times(up, TABLE.up), { mat: MAT.rim, dense: 1.4, cut: [9, 1, 2], skip: "Ff" });
  list.push({ o: at(0, 0, -0.035), e, f: times(up, TABLE.up), n: [18, 4], mat: MAT.back, side: 0, floor: 0, seed, dense: 0 });
  for (const q of [0.42, 1.52, 2.4, 3.46]) list.push(...box(at(0.02, q, -0.1), times(way, TABLE.long - 0.04), times(out, 0.065), times(up, 0.05), { mat: MAT.steel, dense: 0, cut: [18, 1, 1], skip: "F" }));
  for (let i = 0; i < POSTS; i++) {
    const s = 1.65 + (i * (TABLE.long - 3.3)) / (POSTS - 1);
    list.push(...box(at(s - 0.03, 0.2, -0.17), times(way, 0.06), times(out, 0.07), times(up, 3.5), { mat: MAT.steel, dense: 0, cut: [1, 1, 4] }));
    const feet = [0.95, 3.0].map((q) => {
      const head = at(s, q, -0.17);
      const foot = groundAt(head[0], head[2]) - 0.12;
      list.push(...box([head[0] - 0.035, foot, head[2] - 0.055], [0.07, 0, 0], [0, head[1] - foot + 0.03, 0], [0, 0, 0.11], { mat: MAT.steel, dense: 0.8, cut: [1, 4, 1], skip: "fF", seed: i * 9 + seed }));
      return { head, foot };
    });
    // A brace from the back post up to the frame.
    list.push(...beam([feet[1].head[0], feet[1].foot + 1, feet[1].head[2] - 0.05], at(s, 1.75, -0.19), 0.045, 0.045, { mat: MAT.steel, dense: 0 }));
  }
  return list;
}

/* ---- the power unit ---- */

function power(): Patch[] {
  const { at, way, long: l, wide: w } = POWER;
  const foot = Math.max(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, r]) => groundAt(at[0] + (way[0] * a * l - way[1] * r * w) / 2, at[1] + (way[1] * a * l + way[0] * r * w) / 2))) + 0.16;
  const s = stand(at, way, foot);
  const list = s.box([-l / 2, l / 2], [-1.1, 0], [-w / 2, w / 2], { mat: MAT.slab, cut: [6, 2, 3], skip: "f" });
  // The inverter's cabin, with its doors to the rows and its roof a hand's width out over them.
  list.push(...s.box([-3.75, 0.75], [0.05, 2.38], [-1.05, 1.05], { mat: MAT.cabinet, dense: 1.6, cut: [6, 4, 3], skip: "f" }));
  list.push(...s.box([-3.83, 0.83], [2.38, 2.47], [-1.13, 1.13], { mat: MAT.rim, dense: 1.4, cut: [4, 1, 2] }));
  for (const r of [-1.05, 1.05]) for (const a of [-3.3, -1.0]) list.push(...s.box([a, a + 1.25], [1.45, 2.15], [r - 0.025, r + 0.025], { mat: MAT.louvre, cut: [2, 1, 1] }));
  // The transformer beside it, in its own case with the cooling fins on both sides.
  list.push(...s.box([1.5, 3.45], [0.08, 1.62], [-0.72, 0.72], { mat: MAT.cabinet, dense: 1.6, cut: [3, 3, 2], skip: "f", seed: 90 }));
  list.push(...s.box([1.44, 3.51], [1.62, 1.7], [-0.8, 0.8], { mat: MAT.rim, dense: 1.4 }));
  for (const r of [-1, 1]) for (let i = 0; i < 11; i++) list.push(...s.box([1.62 + i * 0.165, 1.65 + i * 0.165], [0.35, 1.45], r < 0 ? [-1.02, -0.72] : [0.72, 1.02], { mat: MAT.cabinet, dense: 0.5, seed: 90 }));
  return list;
}

/** Everything solid on the farm but the glass. */
export const buildParts = (): Patch[] => [...TABLES.flatMap((t, i) => table(t, i * 11)), ...power(), ...buildTrailer({ ...TRAILER, foot: groundAt(...TRAILER.at) }, MAT)];

/** The glass, panel by panel: where it lies on its table, which row and table it is of, and its way out. */
export type Glass = { position: Float32Array; normal: Float32Array; pane: Float32Array; seen: Float32Array; index: Uint32Array };
export function buildGlass(seenAt: (x: number, z: number) => number): Glass {
  const [ni, nj] = [27, 2];
  const each = (ni + 1) * (nj + 1);
  const n = TABLES.length * each;
  const glass: Glass = { position: new Float32Array(n * 3), normal: new Float32Array(n * 3), pane: new Float32Array(n * 4), seen: new Float32Array(n), index: new Uint32Array(TABLES.length * ni * nj * 6) };
  let [k, w] = [0, 0];
  for (const t of TABLES) {
    const out = less(placeOn(t, 0, 0, 1), placeOn(t, 0, 0));
    for (let i = 0; i <= ni; i++) {
      for (let j = 0; j <= nj; j++, k++) {
        const [s, q] = [i * PANEL.wide, j * PANEL.long];
        const at = placeOn(t, s, q);
        glass.position.set(at, k * 3);
        glass.normal.set(out, k * 3);
        glass.pane.set([s, q, t.row, t.at], k * 4);
        glass.seen[k] = seenAt(at[0], at[2]);
        if (!i || !j) continue;
        glass.index.set([k - nj - 2, k - nj - 1, k, k - nj - 2, k, k - 1], w);
        w += 6;
      }
    }
  }
  return glass;
}
