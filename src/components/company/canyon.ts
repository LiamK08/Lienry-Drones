// The street of glass on /company: two rows of towers in one-point perspective, looking up the street between
// them, with the words in the sky at its end. Only numbers here, no DOM: the server draws the finished street
// from them as an svg (PaneTowers), and the canvas paints the same street pane by pane (streetPainter.ts).

/** Where the words stand: half their width, and the foot of the last line. */
export type Words = { half: number; top: number; foot: number };

type Pt = readonly [x: number, y: number];

/** One wall of glass: a front, facing the reader, or the side that runs away up the street. */
export type Face = {
  side: -1 | 1;
  kind: "side" | "front";
  /** 0 the nearest tower, then up the street. */
  tower: number;
  /** Columns and floors, their pitches in the wall's own units, and a point of it on the page. */
  cols: number;
  floors: number;
  col: number;
  row: number;
  at: (u: number, height: number) => Pt;
  height: number;
  length: number;
};

export type Street = {
  w: number;
  h: number;
  /** Where every line runs to. */
  eye: Pt;
  faces: Face[];
  /** The middle of each second tower's roof, where the docks stand, and the dock's scale. */
  docks: readonly [Pt, Pt];
  dock: number;
};

/** A floor is three rows of panes and a slab, in panes. */
export const FLOOR = 3.5;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function createStreet(w: number, h: number, words: Words): Street {
  const cx = w / 2;
  // Beside the words where there is room for a tower there, or all of it under them.
  const beside = cx - words.half > 190;
  const cy = Math.round(beside ? h * 0.8 : h * 0.86);
  const lift = beside ? h * 0.2 : h * 0.13;
  const pane = clamp(w / 58, 14, 27);
  const deep = cx / 0.86;
  const faces: Face[] = [];
  const docks: Pt[] = [];

  for (const side of [-1, 1] as const) {
    const left = side < 0;
    const point = (x: number, height: number, z: number): Pt => [cx + (side * x) / z, cy + (lift - height) / z];
    // Each tower's front and side: how far from the middle of the page its edges stand, and its roof.
    const second = beside ? words.half + (left ? 74 : 92) : cx * (left ? 0.5 : 0.56);
    const first = beside ? second + clamp(cx - second - 130, 70, 148) : Math.max(words.half + 6, cx * 0.76);
    const under = words.foot + (beside ? 54 : 34);
    const towers = [
      { out: cx, edge: cx, back: first, roof: -h },
      { out: first, edge: second, back: second - (beside ? 40 : 22), roof: beside ? h * (left ? 0.3 : 0.4) : under + (left ? 10 : 78) },
      { out: second - (beside ? 40 : 22), edge: beside ? words.half * (left ? 0.74 : 0.6) : cx * 0.26, back: beside ? words.half * (left ? 0.6 : 0.47) : cx * 0.19, roof: Math.max(under + (left ? 34 : 6), cy - h * 0.18) },
      { out: beside ? words.half * (left ? 0.6 : 0.47) : cx * 0.19, edge: (beside ? words.half : cx * 0.46) * (left ? 0.3 : 0.32), back: (beside ? words.half : cx * 0.46) * (left ? 0.23 : 0.25), roof: cy - h * (left ? 0.075 : 0.11) },
    ];
    let z = 1;
    towers.forEach((t, tower) => {
      const wall = t.edge * z;
      const height = lift + (cy - t.roof) * z;
      const end = wall / t.back;
      const add = (kind: Face["kind"], length: number, col: number, at: Face["at"]) => {
        // Whole columns, a little wider or narrower than asked, so the glass runs from corner to corner.
        const row = pane;
        const cols = Math.max(1, Math.round(length / col));
        col = length / cols;
        faces.push({ side, kind, tower, cols, floors: Math.ceil(height / (row * FLOOR)), col, row, at, height, length });
      };
      if (tower > 0) {
        const near = z;
        const front = (t.out - t.edge) * near;
        // Columns run from the corner outwards, so the corner is always a whole pane.
        add("front", front, pane, (u, y) => point(wall + u, y, near));
      }
      const near = z;
      add("side", (end - near) * deep, pane * (tower ? 1.5 : 1), (u, y) => point(wall, y, near + u / deep));
      if (tower === 1) docks[left ? 0 : 1] = point(wall + ((t.out - t.edge) * near) / 2, height, near);
      z = end * 1.13;
    });
  }
  const f = faces.find((a) => a.tower === 1 && a.kind === "front")!;
  const [x0] = f.at(0, 0);
  const [x1] = f.at(f.length, 0);
  return { w, h, eye: [cx, cy], faces, docks: docks as [Pt, Pt], dock: clamp((Math.abs(x1 - x0) * 0.62) / 120, 0.26, 0.72) };
}

/** A wall's outline, and the seams between its panes, as svg paths. */
export function drawn(f: Face) {
  const n = (p: Pt) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const outline = `M${n(f.at(0, 0))}L${n(f.at(0, f.height))}L${n(f.at(f.length, f.height))}L${n(f.at(f.length, 0))}Z`;
  let seams = "";
  for (let c = 0; c <= f.cols; c++) seams += `M${n(f.at(c * f.col, 0))}L${n(f.at(c * f.col, f.height))}`;
  for (let k = 0; k <= f.floors; k++) {
    for (const j of [0, 0.5, 1.5, 2.5]) {
      const y = f.height - (k * FLOOR + j) * f.row;
      if (y > 0.2 * f.row) seams += `M${n(f.at(0, y))}L${n(f.at(f.length, y))}`;
    }
  }
  const [a, b] = [f.at(0, 0)[0], f.at(f.length, 0)[0]];
  const pitch = Math.min(Math.abs(b - a) / Math.max(1, f.length / f.col), Math.abs(f.at(0, f.row)[1] - f.at(0, 0)[1]));
  return { outline, seams, gap: Math.max(0.8, pitch * 0.28) };
}

/** The light along the second towers' roofs and corners, and the far ones': one path for each. */
export function edges(street: Street, tower: number) {
  const n = (p: Pt) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  return street.faces
    .filter((f) => f.tower === tower)
    .map((f) => (f.kind === "front" ? `M${n(f.at(f.length, f.height))}L${n(f.at(0, f.height))}L${n(f.at(0, 0))}` : `M${n(f.at(0, f.height))}L${n(f.at(f.length, f.height))}`))
    .join("");
}
