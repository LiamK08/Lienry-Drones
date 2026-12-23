"use client";

import { FLOORS } from "@/components/three/software/dims";
import { COLS, mapPath } from "./FacadeMap";
import { EAST_AT } from "./nightAt";
import s from "./NightScene.module.css";

const PITCH = [9.6, 9.6] as const;
const GAP = 12;
const north = COLS.N * PITCH[0];
const box = `0 0 ${north + GAP + COLS.E * PITCH[0] - 1.5} ${FLOORS * PITCH[1] - 1.5}`;
const washed = (f: number) => f >= EAST_AT;

/** The live wash's map: the north face washed, the east face half way down. A client drawing, like every large
 *  one: its lines are sent once, in the HTML. */
export function NightMap() {
  return (
    <svg viewBox={box} className="mt-4 w-full" aria-hidden="true">
      <path d={mapPath("N", PITCH)} fill="var(--color-accent)" />
      <g transform={`translate(${north + GAP} 0)`}>
        <path d={mapPath("E", PITCH, (f) => washed(f))} fill="var(--color-accent)" />
        <path d={mapPath("E", PITCH, (f) => !washed(f))} fill="var(--color-map-pending)" />
        <path d={mapPath("E", PITCH, (f, b) => f === EAST_AT - 1 && b < 6)} fill="var(--color-map-half)" />
        <path d={mapPath("E", PITCH, (f, b) => f === EAST_AT - 1 && b === 6)} fill="var(--color-water)" className={s.beat} />
      </g>
    </svg>
  );
}
