import { middleIn, nearest, type Hit, type Solid } from "../survey/pick";
import type { P3 } from "../survey/shapes";
import { FROM } from "../survey/steps";
import { DIRTY, ROUTE, ROW_DIRT } from "./dirt";
import { POWER, ROWS, TABLE, TRAILER, groundAt, placeOn, turned } from "./site";

type Piece = Solid & { row: number };
/** Every row as a visitor points at it: one outline round its tables. */
const PIECES: Piece[] = ROWS.flatMap(({ tables }, row) => {
  const [first, last] = [tables[0], tables[tables.length - 1]];
  const ring: P3[] = [placeOn(first, 0, 0), placeOn(first, TABLE.long, 0), placeOn(last, TABLE.long, 0), placeOn(last, TABLE.long, TABLE.up), placeOn(first, TABLE.long, TABLE.up), placeOn(first, 0, TABLE.up)];
  return tables.map((t): Piece => {
    const [a, b, c, d] = [placeOn(t, 0, 0), placeOn(t, TABLE.long, 0), placeOn(t, TABLE.long, TABLE.up), placeOn(t, 0, TABLE.up)];
    return { id: `row-${row}`, name: `Row ${row + 1}`, detail: "", row, ring, tris: [[a, b, c], [a, c, d]] };
  });
});
/** A standing box as something to point at. */
const standing = (id: string, name: string, detail: string, ring: ReturnType<typeof turned>, high: number): Piece => {
  const foot = Math.min(...ring.map((p) => groundAt(...p)));
  const top = ring.map((p): P3 => [p[0], foot + high, p[1]]);
  return {
    id, name, detail, row: -1, ring: top,
    tris: [[top[0], top[1], top[2]], [top[0], top[2], top[3]], ...top.flatMap((p, i): [P3, P3, P3][] => {
      const q = top[(i + 1) % 4];
      return [[p, q, [q[0], foot, q[2]]], [p, [q[0], foot, q[2]], [p[0], foot, p[2]]]];
    })],
  };
};
const REST = [standing("power", "Power unit", "Left out", turned(POWER), 2.4), standing("trailer", "Our trailer", "Hose, pump and spare batteries", turned({ ...TRAILER, long: 3.5, wide: 2.2 }), 1.2)];
const ALL = [...PIECES, ...REST];

/** What the clean makes of a row at a moment of the story. */
const state = (row: number, c: number) => (c < DIRTY[0] ? "" : c > ROUTE[row * 2 + 1].t[1] ? ", washed" : `, dirt ${ROW_DIRT[row]} of 100`);

/** In 3D: the nearest row, the power unit or the trailer on the line of sight. */
export function hitSolid(o: P3, d: P3, ground: (x: number, z: number) => number, t: number): Hit | null {
  const { hit } = nearest(o, d, ALL, ({ row, detail }) => (row < 0 ? detail : `${Math.round(ROWS[row].long)} m long${state(row, t - FROM.clean)}`), [], ground);
  return hit && { ...hit, at: middleIn(hit.ring) };
}
