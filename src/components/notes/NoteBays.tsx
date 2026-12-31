"use client";

import type { CSSProperties, ReactNode } from "react";
import { Drawing, Facade, Drone, Trailer, type Pane } from "@/components/drawings/kit";
import s from "./Notes.module.css";

const at = (t: number, more?: Record<string, string>) => ({ "--at": t, ...more }) as CSSProperties;
const GROUND = 250;
const tower = { x: 20, y: 30, w: 88, h: GROUND - 30, cols: 4, rows: 10 } as const;
const marks = new Set(["3-1", "4-1", "4-2", "7-3"]);
const washed = (r: number, c: number): Pane => (r < 4 || (r === 4 && c > 1) ? "glass" : "off");

/** One bay of the drawing: 180 units wide on a ground line that meets its neighbours'. */
function Bay({ children }: { children: ReactNode }) {
  return (
    <Drawing ground="night" viewBox="0 0 180 262" className="h-auto w-full">
      <path d={`M0 ${GROUND}h180`} stroke="var(--d-soft)" />
      {children}
    </Drawing>
  );
}

// Scan, plan, clean, check, report: the same tower at each step, the hose running along the ground from our trailer in
// the last bay to the drone at work in the third.
const bays: readonly ReactNode[] = [
  <Bay key="scan">
    <Facade {...tower} pane={() => "off"} />
    {Array.from({ length: 9 }, (_, i) => (
      <path key={i} d={`M${tower.x} ${tower.y + ((i + 1) * tower.h) / 10}h${tower.w}`} stroke="var(--d-soft)" strokeWidth="1" strokeDasharray="2 4" />
    ))}
    <path d={`M${tower.x + 22} ${tower.y}v${tower.h}M${tower.x + 44} ${tower.y}v${tower.h}M${tower.x + 66} ${tower.y}v${tower.h}`} stroke="var(--d-soft)" strokeWidth="1" strokeDasharray="2 4" />
    {/* Its height and its width, measured. */}
    <path className={s.draw} pathLength={1} style={at(0.5)} d={`M10 ${tower.y}v${tower.h}`} stroke="var(--d-line)" />
    <path d={`M7 ${tower.y}h6M7 ${GROUND - 1}h6`} stroke="var(--d-line)" />
    <g className={s.fly} style={at(0.1, { "--from": "30px, -10px" })}>
      <g className={s.sweep}>
        <path d={`M122 68 ${tower.x} 44v48z`} fill="var(--d-water)" fillOpacity=".2" stroke="none" />
        <path d={`M${tower.x} 44v48`} stroke="var(--color-white)" strokeWidth="2.5" />
        <Drone x={147} y={66} scale={0.29} lance={false} />
      </g>
    </g>
  </Bay>,
  <Bay key="plan">
    <Facade {...tower} />
    <g className={s.act} style={at(0.9)} stroke="var(--d-line)">
      <rect x={tower.x + 3} y={tower.y + 3} width={tower.w - 6} height="85" rx="2" fill="var(--d-glass)" fillOpacity=".45" />
      <rect x={tower.x + 3} y={tower.y + 91} width={tower.w - 6} height="126" rx="2" />
    </g>
    <path className={s.draw} pathLength={1} style={at(1.2, { "--for": "1.3s" })} d="M31 46h66v21H31v21h66v21H31v21h66v21H31v21h66v21H31v21h66" stroke="var(--color-white)" strokeWidth="2" />
    <circle cx="31" cy="46" r="4" fill="var(--color-white)" stroke="none" />
    <g className={s.act} style={at(2.4)}>
      <circle cx="97" cy="214" r="4" fill="var(--color-night)" stroke="var(--color-white)" />
      {/* Each zone's own setting. */}
      <path d="M122 76h46M122 184h46" stroke="var(--d-soft)" strokeWidth="3" />
      <path d="M122 76h32M122 184h16" stroke="var(--d-line)" strokeWidth="3" />
      <circle cx="154" cy="76" r="5.5" fill="var(--color-night)" stroke="var(--color-white)" />
      <circle cx="138" cy="184" r="5.5" fill="var(--color-night)" stroke="var(--color-white)" />
    </g>
  </Bay>,
  <Bay key="clean">
    <Facade {...tower} />
    <g className={s.act} style={at(2)}>
      <Facade {...tower} frame={false} pane={washed} />
    </g>
    <path d="M180 247h-14c-26 0-36-20-26-52 9-28 20-38 17-60" stroke="var(--d-soft)" strokeWidth="4" />
    <path d="M180 247h-14c-26 0-36-20-26-52 9-28 20-38 17-60" stroke="var(--d-water)" strokeDasharray="6 5" />
    <g className={s.fly} style={at(1.7, { "--from": "26px, 14px" })}>
      <Drone x={151} y={126} scale={0.3} spray reach={26} />
    </g>
  </Bay>,
  <Bay key="check">
    <Facade {...tower} pane={(r, c) => (marks.has(`${r}-${c}`) ? "dull" : "glass")} />
    <g className={s.act} style={at(2.7)}>
      <Facade {...tower} frame={false} pane={(r, c) => (marks.has(`${r}-${c}`) ? "mark" : "off")} />
    </g>
    <path className={s.draw} pathLength={1} style={at(2.5)} d="M42 91h45v48H42z" stroke="var(--color-white)" strokeWidth="2" />
    <path d="M0 247h180" stroke="var(--d-soft)" strokeWidth="4" />
    <path d="M0 247h180" stroke="var(--d-water)" strokeDasharray="6 5" />
    <g className={s.fly} style={at(2.3, { "--from": "24px, 0px" })}>
      <path d="M126 114 87 92v46z" fill="var(--d-water)" fillOpacity=".16" stroke="none" />
      <Drone x={150} y={112} scale={0.29} lance={false} />
    </g>
  </Bay>,
  <Bay key="report">
    <path d="M0 247h30c12 0 9-20 15-44" stroke="var(--d-soft)" strokeWidth="4" />
    <path d="M0 247h30c12 0 9-20 15-44" stroke="var(--d-water)" strokeDasharray="6 5" />
    <Trailer x={92} y={GROUND} scale={0.86} load="packed" />
    <g transform="translate(-14 16) scale(1.1)">
    <g className={s.fly} style={at(3, { "--from": "0px, 14px" })}>
      <rect x="62" y="14" width="68" height="78" rx="4" fill="var(--color-white)" stroke="none" />
      <path d="M86 32h34M86 49h26M86 66h30" stroke="var(--color-muted-on-dark)" strokeWidth="3" />
      <path className={s.draw} pathLength={1} style={at(3.4, { "--for": "0.4s" })} d="m70 32 3 3 5-6" stroke="var(--color-accent)" strokeWidth="2.5" />
      <path className={s.draw} pathLength={1} style={at(3.55, { "--for": "0.4s" })} d="m70 49 3 3 5-6" stroke="var(--color-accent)" strokeWidth="2.5" />
      <path className={s.draw} pathLength={1} style={at(3.7, { "--for": "0.4s" })} d="m70 66 3 3 5-6" stroke="var(--color-accent)" strokeWidth="2.5" />
      <path d="M70 81h50" stroke="var(--color-accent)" strokeWidth="3" />
    </g>
    </g>
  </Bay>,
];

/** The drawing of step `n`. Client drawings, like every large one: their lines are sent once, in the HTML. */
export function NoteBay({ n }: { n: number }) {
  return bays[n] ?? null;
}
