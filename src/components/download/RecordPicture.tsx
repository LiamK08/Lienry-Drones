"use client";

import type { CSSProperties } from "react";
import { Dock, Drawing } from "@/components/drawings/kit";
import { project, zones } from "@/content/software";
import { Chip, Screen } from "./Screen";
import { Stage } from "./Stage";
import c from "./Stage.module.css";
import s from "./RecordPicture.module.css";

// A demo month that starts on a Monday. It is the 24th: the last scan was two days ago and found debris, so the
// clean is on Thursday the 25th; the one before was on Thursday the 11th.
const DAYS = 30;
const TODAY = 24;
const LAST = 11;
const NEXT = 25;
const FOUND = 22;
const [weekday, hour] = project.nextClean.split(" ");
const isScan = (d: number) => d % 2 === 0;

/** A clean's own mark: a drop. */
const Drop = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 12 14" className={className} fill="currentColor">
    <path d="M6 .8c3 3.7 4.8 6.2 4.8 8.4a4.8 4.8 0 0 1-9.6 0C1.2 7 3 4.5 6 .8Z" />
  </svg>
);

const Tick = () => (
  <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
    <path d="m4 8.5 2.5 2.5L12 5.5" />
  </svg>
);

function Day({ d }: { d: number }) {
  const kind = d === LAST ? "last" : d === NEXT ? "next" : d === FOUND ? "found" : isScan(d) ? (d < TODAY ? "scan" : "due") : "none";
  return (
    <span className={s.day} data-kind={kind} data-today={d === TODAY ? "" : undefined} style={{ "--d": d } as CSSProperties}>
      {kind === "last" || kind === "next" ? <span className={s.disc} /> : null}
      {kind === "next" ? <span className={s.pulse} /> : null}
      <span className="relative">{d}</span>
      {kind === "scan" || kind === "due" || kind === "found" ? <span className={s.dot} /> : null}
    </span>
  );
}

/**
 * Row 4: the month as the software would keep it. Re-scans every two days, the one that found debris, the clean that
 * was run and the one that is due; beside it what that clean covered, zone by zone, and what is next.
 */
export function RecordPicture() {
  return (
    <Stage ground={s.dawn} settle={3400} pause="left-1 bottom-1">
      <div aria-hidden="true" className={s.panes} />
      {/* Between cleans: the dock on its roof, shut, the drone in the lit bay. */}
      <Drawing ground="accent" rest viewBox="0 0 320 180" className={s.roof}>
        <path d="M-40 150H680v60H-40z" fill="var(--d-face)" stroke="none" />
        <path d="M-40 150H680M-40 160H680" stroke="var(--d-line)" />
        <path d="M-40 150v-26M4 150v-26M296 150v-26M442 150v-26M588 150v-26M-40 124H20M280 124h400" stroke="var(--d-soft)" />
        <Dock x={150} y={150} scale={1.65} parked />
      </Drawing>
      <Screen
        order={0}
        label={`A month on the demo building: a re-scan every two days, debris found on Monday the ${FOUND}nd, and cleans on Thursday the ${LAST}th and Thursday the ${NEXT}th.`}
        title="This month"
        sub="Scans and cleans"
        className={`${c.card} ${s.month} p-5`}
      >
        <span className={`${s.week} mt-4 text-[0.75rem] leading-none text-muted`}>
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
            <span key={i} className="text-center">
              {d}
            </span>
          ))}
        </span>
        <span className={`${s.week} mt-1.5`}>
          {Array.from({ length: DAYS }, (_, i) => (
            <Day key={i} d={i + 1} />
          ))}
        </span>
      </Screen>
      <Screen order={2} label={`The clean of Thursday the ${LAST}th, four zones: ${zones.map((z) => `${z.name.toLowerCase()} at ${z.pressure}`).join(", ")}.`} title={`Clean, ${weekday} ${LAST}`} sub={`Started ${hour}`} className={`${c.card} ${s.record} p-5 pb-3`}>
        <ul className="mt-3">
          {zones.map((z, i) => (
            <li key={z.id} className="flex items-center gap-2.5 border-t border-line py-[0.5625rem] text-small leading-[1.2]" style={{ "--k": i } as CSSProperties}>
              <span className={`${s.tick} flex size-[1.125rem] shrink-0 items-center justify-center rounded-pill bg-accent text-white`}>
                <Tick />
              </span>
              <span className="flex-1 tracking-[-0.015em]">{z.name}</span>
              <span className="whitespace-nowrap text-muted tabular-nums">{z.pressure}</span>
            </li>
          ))}
        </ul>
      </Screen>
      <Screen order={1} label={`The next clean, ${weekday === "Thu" ? "Thursday" : weekday} at ${hour}, with ${project.debrisZones} zones of debris to wash.`} title="Next clean" className={`${c.card} ${c.wide} ${s.next} p-4`}>
        <span className="mt-3 flex items-center gap-2 leading-none text-accent">
          <Drop className="h-5 w-4 shrink-0" />
          <span className="text-[1.375rem] font-medium tracking-[-0.03em] text-ink tabular-nums">{project.nextClean}</span>
        </span>
        <span className="mt-3.5 flex items-center justify-between border-t border-line pt-3 text-small leading-none">
          <span className="text-muted">Debris</span>
          <Chip tone="debris">{`${project.debrisZones} zones`}</Chip>
        </span>
      </Screen>
    </Stage>
  );
}
