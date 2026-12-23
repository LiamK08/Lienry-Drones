"use client";

import { zones } from "@/content/software";
import { Screen } from "./Screen";
import { Stage } from "./Stage";
import { GroundPlan, Lines, Model, TOWER_BOX } from "./Tower";
import * as t from "./tower";
import c from "./Stage.module.css";
import s from "./ZonesPicture.module.css";

/** Each zone's turn on the shared clock. */
const turns = [s.is0, s.is1, s.is2, s.is3];

/**
 * Row 2: the building waiting in pale glass, one zone at a time lit in the accent. The list's highlight, the
 * number on the building and the pressure slider are one clock, so what is lit is what is being set. A coded
 * pointer holds the slider's knob and drags it to each zone's pressure.
 */
export function ZonesPicture() {
  return (
    <Stage ground={s.sky} settle={4200} pause="left-1 top-1">
      <div aria-hidden="true" className="absolute inset-0">
        <div className={s.tower}>
          <GroundPlan grid="rgb(31 93 140 / 0.13)" shade={0.16} />
          <Model look="plan" />
          {zones.map((z, i) => (
            <svg key={z.id} viewBox={TOWER_BOX} fill="none" className={`${turns[i]} absolute inset-0 size-full overflow-visible`}>
              <path d={t.ZONE_PANES[z.id]} fill={z.id === "east" ? "var(--color-accent-hover)" : "var(--color-accent-on-night)"} />
            </svg>
          ))}
          <svg viewBox={TOWER_BOX} fill="none" strokeLinejoin="round" className="absolute inset-0 size-full overflow-visible">
            <Lines slabE="tint" side={0.7} />
          </svg>
          {zones.map((z, i) => (
            <span key={z.id} className={s.pin} style={{ left: `${t.ZONE_PINS[z.id][0]}%`, top: `${t.ZONE_PINS[z.id][1]}%` }}>
              <span className={`${s.pinOn} ${turns[i]}`} />
              <span className="relative">{z.order}</span>
            </span>
          ))}
        </div>
      </div>
      <Screen order={0} label={`The demo building's four zones and the pressure set for each: ${zones.map((z) => `${z.name.toLowerCase()} ${z.pressure}`).join(", ")}.`} title="Zones" sub="Surface and pressure" className={`${c.card} ${s.list} px-2 pb-2 pt-4 [&>div:first-child]:px-3`}>
        <ol className="relative mt-3">
          <li aria-hidden="true" className={s.lit} />
          {zones.map((z) => (
            <li key={z.id} className={`${s.row} relative flex items-center gap-2.5 px-3`}>
              <span className="flex size-6 shrink-0 items-center justify-center rounded-pill border border-hairline bg-white text-[0.75rem] font-semibold leading-none text-accent tabular-nums">{z.order}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-small font-medium leading-[1.2] tracking-[-0.015em]">{z.name}</span>
                <span className="mt-0.5 block text-[0.75rem] leading-[1.2] text-muted">{z.preset}</span>
              </span>
              <span className="whitespace-nowrap text-small font-semibold leading-none tabular-nums">{z.pressure}</span>
            </li>
          ))}
        </ol>
      </Screen>
      <Screen order={1} label={`The pressure slider, set to ${zones[0].pressure} for the north facade.`} title="Pressure" className={`${c.card} ${c.wide} ${s.dial} p-4 pb-3.5`}>
        <span className="mt-3 flex items-baseline gap-1.5 leading-none">
          <span className={`${s.count} text-[2.25rem] font-medium tracking-[-0.04em] tabular-nums`} />
          <span className="text-small text-muted">bar</span>
        </span>
        <span aria-hidden="true" className={s.track}>
          <span className={s.fill} />
          <span className={s.slide}>
            <span className={s.knob} />
            <svg viewBox="0 0 14 19" className={s.pointer}>
              <path d="M1 1v14.2l3.9-3.5 2.6 5.9 2.5-1.1-2.6-5.8h5.3L1 1Z" fill="var(--color-ink)" stroke="var(--color-white)" strokeWidth="1.25" strokeLinejoin="round" />
            </svg>
          </span>
        </span>
        <span className="mt-6 flex justify-between text-[0.75rem] leading-none text-muted">
          <span>Softer</span>
          <span>Stronger</span>
        </span>
      </Screen>
    </Stage>
  );
}
