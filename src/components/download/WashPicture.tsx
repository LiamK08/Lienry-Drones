"use client";

import type { CSSProperties, ReactNode } from "react";
import { Drawing, Drone, hoseAt } from "@/components/drawings/kit";
import { FLOORS } from "@/components/three/software/dims";
import { zones } from "@/content/software";
import { COLS, mapPath } from "./FacadeMap";
import { Chip, Screen } from "./Screen";
import { Stage } from "./Stage";
import * as t from "./tower";
import c from "./Stage.module.css";
import s from "./WashPicture.module.css";

const PITCH = [15, 9.5] as const;
const MAP = { w: COLS.N * PITCH[0] - 1.5, h: FLOORS * PITCH[1] - 1.5 };
const map = `0 0 ${MAP.w} ${MAP.h}`;
const all = mapPath("N", PITCH);
const storey = mapPath("N", PITCH, (f) => f === FLOORS - 1);

// The drone at the end of its pass, its lance level with the middle of the glass.
const AT = { x: t.WALL_HIT[0] - 35, y: t.WALL_HIT[1] - 6, scale: 0.19 };
const nose = [AT.x + 109 * AT.scale, AT.y + 31 * AT.scale] as const;
const [hx, hy] = hoseAt({ ...AT, facing: "right" });

/** One layer of the wall, all of them in one box so they slide by the same percentages. */
const Wall = ({ children }: { children: ReactNode }) => (
  <svg viewBox={t.WALL_BOX} fill="none" className="absolute inset-0 size-full overflow-visible">
    {children}
  </svg>
);

/**
 * Row 3: close on the wall at night. The drone runs out along a storey and wets it, comes back and leaves it
 * clear and lit, then the wall rises by one storey and it starts on the next. The map in the card is the same
 * clock: it fills that storey panel by panel, and its floor counts down.
 */
export function WashPicture() {
  const vars = { "--mask": t.WALL_MASK, "--rx": t.WALL_RUN.x, "--ry": t.WALL_RUN.y, "--storey": t.WALL_RUN.storey } as CSSProperties;
  return (
    <Stage ground={s.night} settle={2400} tone="dark">
      <div aria-hidden="true" className={s.art} style={vars}>
        <div className={s.glow} />
        <div className={`${s.camera} ${s.layer}`}>
          <Wall>
            <defs>
              <linearGradient id="dw-face" gradientUnits="userSpaceOnUse" x1="59" y1="230" x2="188" y2="386">
                <stop offset="0" stopColor="var(--color-ink-raised)" />
                <stop offset="1" stopColor="var(--color-accent-hover)" />
              </linearGradient>
              <linearGradient id="dw-clean" gradientUnits="userSpaceOnUse" x1="59" y1="240" x2="188" y2="330">
                <stop offset="0" stopColor="var(--color-water)" />
                <stop offset="0.45" stopColor="var(--color-accent-on-dark)" />
                <stop offset="1" stopColor="var(--color-sky)" />
              </linearGradient>
            </defs>
            <path d={t.WALL_SIDE} fill="var(--color-ink)" />
            <path d={t.WALL_FACE} fill="url(#dw-face)" fillOpacity="0.75" />
            <path d={t.WALL_DONE} fill="url(#dw-clean)" />
            <path d={t.WALL_BRIGHT} fill="var(--color-white)" fillOpacity="0.3" />
          </Wall>
          <div className={`${s.wet} ${s.layer}`}>
            <div className={`${s.wetHold} ${s.layer}`}>
              <Wall>
                <path d={t.WALL_WORK} fill="var(--color-accent-on-night)" />
                <path d={t.WALL_WORK_BRIGHT} fill="var(--color-white)" fillOpacity="0.1" />
              </Wall>
            </div>
          </div>
          <div className={`${s.clean} ${s.layer}`}>
            <div className={`${s.cleanHold} ${s.layer}`}>
              <Wall>
                <path d={t.WALL_WORK} fill="url(#dw-clean)" />
                <path d={t.WALL_WORK_BRIGHT} fill="var(--color-white)" fillOpacity="0.3" />
              </Wall>
            </div>
          </div>
          <Wall>
            <path d={t.WALL_MULLIONS} stroke="var(--color-night)" strokeWidth="0.9" />
            <path d={t.WALL_SLABS} fill="var(--color-ink-raised)" />
            <path d={t.WALL_SIDE_SLABS} fill="var(--color-ink-hover)" />
          </Wall>
        </div>
        <div className={`${s.drone} ${s.layer}`}>
          <Wall>
            <defs>
              <radialGradient id="dw-hit">
                <stop offset="0" stopColor="var(--color-white)" stopOpacity="0.95" />
                <stop offset="0.4" stopColor="var(--color-sky)" stopOpacity="0.5" />
                <stop offset="1" stopColor="var(--color-sky)" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="dw-fan" x1="0" x2="1">
                <stop offset="0" stopColor="var(--color-white)" stopOpacity="0.85" />
                <stop offset="1" stopColor="var(--color-white)" stopOpacity="0.25" />
              </linearGradient>
            </defs>
            <ellipse cx={t.WALL_HIT[0]} cy={t.WALL_HIT[1]} rx="13" ry="17" fill="url(#dw-hit)" />
            <path d={`M${nose[0]} ${nose[1]}L${t.WALL_HIT[0] + 1} ${t.WALL_HIT[1] - 11}V${t.WALL_HIT[1] + 11}z`} fill="url(#dw-fan)" />
          </Wall>
          <Drawing ground="night" viewBox={t.WALL_BOX} className="absolute inset-0 size-full overflow-visible">
            <path d={`M${hx} ${hy}C${hx} ${hy + 16} ${hx - 20} ${hy + 6} ${hx - 19} ${hy - 26}L${hx - 16} ${hy - 200}`} stroke="var(--d-line)" strokeWidth="3.5" />
            <path d={`M${hx} ${hy}C${hx} ${hy + 16} ${hx - 20} ${hy + 6} ${hx - 19} ${hy - 26}L${hx - 16} ${hy - 200}`} stroke="var(--color-night)" strokeWidth="1.25" className={s.hose} />
            <Drone {...AT} facing="right" />
          </Drawing>
        </div>
      </div>
      <Screen
        order={0}
        label={`The north facade as a map, ${COLS.N} panels across and ${FLOORS} floors down, filling panel by panel as the wash works down it, two passes a floor.`}
        title="North facade"
        sub="Two passes a floor"
        className={`${c.card} ${s.map} p-5`}
      >
        <span className="mt-4 flex items-center justify-between">
          <span className="flex items-baseline gap-1.5 leading-none">
            <span className="text-small text-muted">Floor</span>
            <span className={`${s.floor} text-[1.75rem] font-medium tracking-[-0.03em] tabular-nums`} />
            <span className="text-small text-muted">of {FLOORS}</span>
          </span>
          <Chip tone="live">Washing</Chip>
        </span>
        <span aria-hidden="true" className={s.grid} style={{ aspectRatio: `${MAP.w} / ${MAP.h}` }}>
          <svg viewBox={map} className="absolute inset-0 size-full" fill="var(--color-map-pending)">
            <path d={all} />
          </svg>
          <svg viewBox={map} className={`${s.washed} absolute inset-0 size-full`} fill="var(--color-accent)">
            <path d={all} />
          </svg>
          <span className={s.working}>
            <svg viewBox={map} className={`${s.passOne} absolute inset-0 size-full`} fill="var(--color-map-half)">
              <path d={storey} />
            </svg>
            <svg viewBox={map} className={`${s.passTwo} absolute inset-0 size-full`} fill="var(--color-accent)">
              <path d={storey} />
            </svg>
          </span>
        </span>
        <span className="mt-3.5 flex justify-between text-[0.75rem] leading-none text-muted">
          {[["bg-map-pending", "To wash"], ["bg-map-half", "One pass"], ["bg-accent", "Washed"]].map(([swatch, name]) => (
            <span key={name} className="flex items-center gap-1.5">
              <span className={`size-2 ${swatch}`} />
              {name}
            </span>
          ))}
        </span>
      </Screen>
      <Screen order={1} label={`The surface under the lance: ${zones[0].surface.toLowerCase()}, washed at ${zones[0].pressure}.`} title="Surface" sub={zones[0].surface} className={`${c.card} ${c.wide} ${s.surface} p-4`}>
        <span className="mt-3 flex items-center justify-between border-t border-line pt-3 text-small leading-none">
          <span className="text-muted">Pressure</span>
          <span className="font-semibold tabular-nums">{zones[0].pressure}</span>
        </span>
      </Screen>
    </Stage>
  );
}
