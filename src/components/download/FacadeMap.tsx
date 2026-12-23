import { CELLS, FLOORS } from "@/components/three/software/dims";

type Face = "N" | "E";
const cells = { N: CELLS.filter((c) => c.face === "N"), E: CELLS.filter((c) => c.face === "E") };
export const COLS = { N: 16, E: 10 } as const;

/** A face's panels as one path: `pitch` across and down, 1.5 between them, the top floor first. */
export function mapPath(face: Face, pitch: readonly [number, number], keep: (floor: number, bay: number, debris: number) => boolean = () => true) {
  const [px, py] = pitch;
  return cells[face]
    .filter((c) => keep(c.floor, c.bay, c.debris))
    .map((c) => `M${+(c.bay * px).toFixed(1)} ${+((FLOORS - 1 - c.floor) * py).toFixed(1)}h${px - 1.5}v${py - 1.5}h${-(px - 1.5)}z`)
    .join("");
}
