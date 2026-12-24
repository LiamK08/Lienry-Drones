"use client";

import type { CSSProperties } from "react";
import { Drawing, Drone } from "@/components/drawings/kit";
import { BAYS_E, BAYS_N, CELL_COUNT, D, FLOORS, LANTERN, W } from "@/components/three/software/dims";
import { project, zones } from "@/content/software";
import { Chip, Screen } from "./Screen";
import { Stage } from "./Stage";
import { Cloud, GroundPlan, Model, TOWER_BOX, TowerDefs } from "./Tower";
import * as t from "./tower";
import c from "./Stage.module.css";
import s from "./ScanPicture.module.css";

const layer = "absolute inset-0 size-full overflow-visible";
const share = (n: number) => `${Math.round((n / t.TOWER.height) * 10000) / 100}%`;

/** Where the scan stands in the still picture, in storeys from the ground. */
const REST = 5;

const found = [
  { name: "Floors", value: String(FLOORS), icon: "M2.5 4.5h11M2.5 8h11M2.5 11.5h11" },
  { name: "Glass panels", value: String(CELL_COUNT), icon: "M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM9 9h4v4H9z" },
  { name: "Cleaning zones", value: String(zones.length), icon: "M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3" },
] as const;

/** The building from above, to scale, with the loop the drone flew round it. */
function FlightPath() {
  const k = 4.1;
  const [w, d] = [W * k, D * k];
  const loop = `M${-16} ${-6}a10 10 0 0 1 10-10H${w + 6}a10 10 0 0 1 10 10V${d + 6}a10 10 0 0 1-10 10H-6a10 10 0 0 1-10-10z`;
  const roof = { x: (W / 2 + LANTERN.x - LANTERN.w / 2) * k, y: (D / 2 + LANTERN.z - LANTERN.d / 2) * k, w: LANTERN.w * k, h: LANTERN.d * k };
  return (
    <svg viewBox={`-19 -19 ${w + 38} ${d + 38}`} fill="none" className="mt-3 w-full overflow-visible" aria-hidden="true">
      <rect width={w} height={d} fill="var(--color-tint)" stroke="var(--color-accent)" strokeWidth="1.25" />
      <path d={Array.from({ length: BAYS_N - 1 }, (_, i) => `M${((i + 1) * w) / BAYS_N} 0v4M${((i + 1) * w) / BAYS_N} ${d}v-4`).join("") + Array.from({ length: BAYS_E - 1 }, (_, i) => `M0 ${((i + 1) * d) / BAYS_E}h4M${w} ${((i + 1) * d) / BAYS_E}h-4`).join("")} stroke="var(--color-accent)" strokeWidth="0.9" />
      <rect x={roof.x} y={roof.y} width={roof.w} height={roof.h} fill="var(--color-accent-on-dark)" />
      <path d={`M${roof.x + roof.w / 4} ${roof.y}v${roof.h}m${roof.w / 4} 0v${-roof.h}m${roof.w / 4} 0v${roof.h}M${roof.x} ${roof.y + roof.h / 2}h${roof.w}`} stroke="var(--color-white)" strokeWidth="1" />
      <path d={loop} stroke="var(--color-water)" strokeWidth="1.25" strokeDasharray="2.5 3.5" />
      <path d={loop} pathLength="100" stroke="var(--color-accent)" strokeWidth="2.25" strokeLinecap="round" className={s.flight} />
    </svg>
  );
}

/**
 * Row 1: the demo building standing out of its own scan. A cloud of points holds its shape; the drone works down
 * beside it with a level sheet of light, and above that line the points have become the model. The cards say what
 * was found and how it was flown. Loop: the drone reads down to the ground, goes back up, and builds it again.
 */
export function ScanPicture() {
  const vars = {
    "--rise": `-${share(t.RISE + 14)}`,
    "--rest": `-${share(REST * t.STOREY)}`,
    "--mask-model": t.levelMask(t.RISE + 90, 0),
    "--mask-glint": t.levelMask(30, 6),
  } as CSSProperties;
  return (
    <Stage ground="ground-glass" settle={4200}>
      <TowerDefs />
      <div aria-hidden="true" className="absolute inset-0" style={vars}>
        <div className={s.light} />
        <div className={s.tower}>
          <GroundPlan grid="rgb(255 255 255 / 0.16)" />
          <Cloud />
          <div className={`${s.model} ${s.level}`}>
            <div className={s.hold}>
              <Model look="model" />
            </div>
          </div>
          <div className={`${s.glint} ${s.level}`}>
            <div className={s.hold}>
              <svg viewBox={TOWER_BOX} fill="var(--color-white)" className={layer}>
                <path d={t.NORTH} fillOpacity="0.72" />
                <path d={t.EAST} fillOpacity="0.42" />
              </svg>
              <Cloud dense />
            </div>
          </div>
          <div className={s.level}>
            <svg viewBox={TOWER_BOX} fill="none" strokeLinejoin="round" stroke="var(--color-white)" className={layer}>
              <path d={t.SHEET} fill="var(--color-white)" fillOpacity="0.3" stroke="none" />
              <path d={t.WET_LINE} strokeWidth="2.2" />
              <path d={t.RING_FRONT} strokeOpacity="0.9" strokeWidth="1.2" />
            </svg>
            <div className={s.drone}>
              <Drawing ground="accent" viewBox="-150 -44 300 112" className="w-full overflow-visible">
                <Drone lance={false} facing="right" />
              </Drawing>
            </div>
          </div>
        </div>
      </div>
      <Screen order={0} label={`The flight round the demo building seen from above, its footprint ${W} by ${D} metres.`} title="Flight path" sub={`${W}\u00a0×\u00a0${D}\u00a0m`} className={`${c.card} ${c.wide} ${s.path} p-4`}>
        <FlightPath />
      </Screen>
      <Screen
        order={1}
        label={`The scan of the ${project.name.toLowerCase()}, taken ${project.scanAge} ago: ${FLOORS} floors, ${CELL_COUNT} glass panels, ${zones.length} cleaning zones and ${project.debrisZones} zones of built-up debris.`}
        title="Building model"
        sub={`Scanned ${project.scanAge} ago`}
        className={`${c.card} ${s.card} p-5`}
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
            <span aria-hidden="true" className="mx-0.5 size-3 shrink-0 bg-debris" />
            <span className="flex-1">Built-up debris</span>
            <Chip tone="debris">{`${project.debrisZones} zones`}</Chip>
          </li>
        </ul>
      </Screen>
    </Stage>
  );
}
