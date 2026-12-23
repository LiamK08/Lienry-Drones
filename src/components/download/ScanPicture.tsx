import type { CSSProperties } from "react";
import { Drawing, H1 } from "@/components/drawings/kit";
import { CELL_COUNT, FLOORS } from "@/components/three/software/dims";
import { project, zones } from "@/content/software";
import { Chip, Screen } from "./Screen";
import { Stage } from "./Stage";
import * as t from "./tower";
import s from "./scan.module.css";

const box = `0 0 ${t.TOWER.width} ${t.TOWER.height}`;

/** The scan as a cloud of points: where the building stands before the model does. */
function Cloud({ dense = false }: { dense?: boolean }) {
  return (
    <svg viewBox={box} fill="none" strokeLinecap="round" className="absolute inset-0 size-full overflow-visible">
      <path d={t.POINTS.fine} stroke="var(--color-white)" strokeOpacity={dense ? 0.9 : 0.55} strokeWidth="1.2" />
      <path d={t.POINTS.bright} stroke="var(--color-white)" strokeOpacity={dense ? 1 : 0.85} strokeWidth="1.7" />
      <path d={t.EDGE_POINTS} stroke="var(--color-white)" strokeOpacity={dense ? 1 : 0.8} strokeWidth="1.6" />
      <path d={t.STRAY_POINTS} stroke="var(--color-white)" strokeOpacity={dense ? 0.8 : 0.45} strokeWidth="1.4" />
    </svg>
  );
}

/** The model: glass faces under their slabs and mullions, the debris the scan shaded, and the roof glazing. */
function Model() {
  return (
    <svg viewBox={box} fill="none" strokeLinejoin="round" className="absolute inset-0 size-full overflow-visible">
      <defs>
        <linearGradient id="dl-north" x1="0" y1="0" x2="0.55" y2="1">
          <stop offset="0" stopColor="var(--color-white)" />
          <stop offset="0.35" stopColor="var(--color-sky)" />
          <stop offset="0.72" stopColor="var(--color-accent-on-dark)" />
          <stop offset="1" stopColor="var(--color-water)" />
        </linearGradient>
        <linearGradient id="dl-east" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="var(--color-water)" />
          <stop offset="0.5" stopColor="var(--color-accent-on-night)" />
          <stop offset="1" stopColor="var(--color-accent-hover)" />
        </linearGradient>
        <linearGradient id="dl-roof" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="var(--color-sky)" />
          <stop offset="1" stopColor="var(--color-white)" />
        </linearGradient>
      </defs>
      <path d={t.ROOF_TOP} fill="var(--color-white)" />
      <path d={t.ROOF_WELL} fill="url(#dl-roof)" />
      <path d={t.LANTERN_N} fill="var(--color-accent-on-dark)" />
      <path d={t.LANTERN_E} fill="var(--color-accent-on-night)" />
      <path d={t.LANTERN_TOP} fill="var(--color-water)" stroke="var(--color-white)" strokeWidth="1" />
      <path d={t.LANTERN_BARS} stroke="var(--color-white)" strokeWidth="0.9" />
      <path d={t.NORTH} fill="url(#dl-north)" />
      <path d={t.EAST} fill="url(#dl-east)" />
      <path d={t.BRIGHT_PANES} fill="var(--color-white)" fillOpacity="0.34" />
      <path d={t.DARK_PANES} fill="var(--color-accent)" fillOpacity="0.16" />
      <path d={t.DEBRIS.light} fill="var(--color-debris-on-dark)" fillOpacity="0.6" />
      <path d={t.DEBRIS.deep} fill="var(--color-debris)" fillOpacity="0.92" />
      <path d={t.MULLIONS.N} stroke="var(--color-white)" strokeWidth="0.9" />
      <path d={t.MULLIONS.E} stroke="var(--color-white)" strokeOpacity="0.55" strokeWidth="0.8" />
      <path d={t.SLABS.N} fill="var(--color-white)" />
      <path d={t.SLABS.E} fill="var(--color-accent-on-dark)" />
      <path d={t.PARAPET.N} fill="var(--color-white)" />
      <path d={t.PARAPET.E} fill="var(--color-accent-on-dark)" />
      <path d={t.CORNER} stroke="var(--color-white)" strokeWidth="1.4" />
      <path d={t.RIDGE} stroke="var(--color-white)" strokeWidth="1.2" />
    </svg>
  );
}

/** Where the scan stands in the still picture, in storeys from the ground. */
const REST = 5;

const found = [
  { name: "Floors", value: String(FLOORS), icon: "M2.5 4.5h11M2.5 8h11M2.5 11.5h11" },
  { name: "Glass panels", value: String(CELL_COUNT), icon: "M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM9 9h4v4H9z" },
  { name: "Cleaning zones", value: String(zones.length), icon: "M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3" },
] as const;

/**
 * Row 1: the demo building standing out of its own scan. A cloud of points holds its shape; the drone comes down
 * beside it with a level sheet of light, and above that line the points have become the model. Two cards say
 * what was found. Loop: the drone goes back up and reads the building again.
 */
export function ScanPicture() {
  const vars = {
    "--rise": `${t.RISE}px`,
    "--rest": `${-REST * t.STOREY}px`,
    "--mask-model": t.levelMask(t.RISE + 60, 0),
    "--mask-glint": t.levelMask(30, 6),
  } as CSSProperties;
  return (
    <Stage className={`ground-glass relative h-full overflow-hidden rounded-panel ${s.scan}`} settle={6200} pause="bottom-1 left-1">
      <div aria-hidden="true" className="absolute inset-0" style={vars}>
        <div className={s.light} />
        <div className={s.tower}>
          <svg viewBox={box} fill="none" className="absolute inset-0 size-full overflow-visible">
            <path d={t.GROUND} stroke="var(--color-white)" strokeOpacity="0.16" strokeWidth="1" />
          </svg>
          <svg viewBox={box} fill="none" className={`absolute inset-0 size-full overflow-visible ${s.shadow}`}>
            <path d={t.SHADOW} fill="var(--color-night)" />
          </svg>
          <Cloud />
          <div className={s.model}>
            <div className={s.hold}>
              <Model />
            </div>
          </div>
          <div className={s.glint}>
            <div className={s.hold}>
              <svg viewBox={box} fill="none" className="absolute inset-0 size-full overflow-visible">
                <path d={t.NORTH} fill="var(--color-white)" fillOpacity="0.72" />
                <path d={t.EAST} fill="var(--color-white)" fillOpacity="0.42" />
              </svg>
              <Cloud dense />
            </div>
          </div>
          <div className={s.level}>
            <svg viewBox={box} fill="none" strokeLinejoin="round" className="absolute inset-0 size-full overflow-visible">
              <path d={t.SHEET} fill="var(--color-white)" fillOpacity="0.3" />
              <path d={t.WET_LINE} stroke="var(--color-white)" strokeWidth="2.2" />
              <path d={t.RING_FRONT} stroke="var(--color-white)" strokeOpacity="0.9" strokeWidth="1.2" />
            </svg>
          </div>
        </div>
        <div className={s.drone}>
          <Drawing ground="accent" viewBox="-150 -44 300 112" className="w-full overflow-visible">
            <H1 lance={false} facing="right" />
          </Drawing>
        </div>
      </div>
      <Screen
        label={`The scan of the ${project.name.toLowerCase()}, taken ${project.scanAge} ago: ${FLOORS} floors, ${CELL_COUNT} glass panels, ${zones.length} cleaning zones and ${project.debrisZones} zones of built-up debris.`}
        title="Building model"
        sub={`Scanned ${project.scanAge} ago`}
        className={`${s.card} p-5`}
      >
        <ul className="mt-3">
          {found.map((f) => (
            <li key={f.name} className="flex items-center gap-2.5 border-t border-line py-[0.5625rem] text-small leading-[1.2]">
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <path d={f.icon} />
              </svg>
              <span className="flex-1">{f.name}</span>
              <span className="font-semibold tabular-nums">{f.value}</span>
            </li>
          ))}
          <li className="flex items-center gap-2.5 border-t border-line pt-[0.5625rem] text-small leading-[1.2]">
            <span aria-hidden="true" className="mx-0.5 size-3 shrink-0 rounded-[2px] bg-debris" />
            <span className="flex-1">Built-up debris</span>
            <Chip tone="debris">{`${project.debrisZones} zones`}</Chip>
          </li>
        </ul>
      </Screen>
    </Stage>
  );
}
