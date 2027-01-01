"use client";

import type { CSSProperties, ReactNode } from "react";
import { project, zones } from "@/content/software";
import { ChapterScene } from "@/components/blocks/ChapterScene";
import { Drawing, Drone, DRONE_AT, Trailer } from "@/components/drawings/kit";
import { FACADE_MAP_SIZE, FacadeMap, FacadeMapAxis } from "@/components/software/FacadeMap";
import { BLOBS, CELLS, D, FLOOR_H, FLOORS, MAP, W } from "@/components/three/software/dims";
import { DemoTag } from "@/components/ui/DemoTag";
import s from "./OutcomeChapters.module.css";

// The three chapters' pictures (OutcomeChapters): each is a colour field drawn as a wall of glass, the drone's day
// told in the kit's line across the three (it scans, it washes, it rides home on our trailer), and three coded cards from
// the software's demo model standing off it at different depths. The grounds and the drawings are decoration;
// each card is one image to assistive technology and carries its own Demo data tag.

const at = (n: number) => ({ "--i": n }) as CSSProperties;

/** One coded card: `at` is its turn in the arrival. */
function Card({ label, order, night = false, className = "", children }: { label: string; order: number; night?: boolean; className?: string; children: ReactNode }) {
  return (
    <div data-ui="" data-demo="" role="img" aria-label={`${label} Demo data.`} style={at(order)} className={`${s.card} ${className} ${night ? "on-dark bg-night text-white" : "bg-white text-ink"} shadow-float forced-colors:outline forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-[CanvasText]`}>
      {children}
    </div>
  );
}

function CardHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="min-w-0">
        <span className="block text-[0.9375rem] font-semibold leading-tight tracking-[-0.02em]">{title}</span>
        {sub ? <span className="mt-1 block text-caption leading-tight text-muted">{sub}</span> : null}
      </span>
      <DemoTag />
    </div>
  );
}

/** The curtain wall's glazing: the field's own bars, and the few panes that catch the light. */
function Glazing({ cols, rows, lit, className = "" }: { cols: number; rows: number; lit: readonly (readonly [col: number, row: number, light: number])[]; className?: string }) {
  const bars = [...Array.from({ length: cols - 1 }, (_, i) => `M${i + 1} 0V${rows}`), ...Array.from({ length: rows - 1 }, (_, i) => `M0 ${i + 1}H${cols}`)].join("");
  return (
    <svg viewBox={`0 0 ${cols} ${rows}`} preserveAspectRatio="none" className={`absolute inset-0 size-full ${className}`}>
      {lit.map(([c, r, light], i) => (
        <rect key={`${c}-${r}`} x={c} y={r} width="1" height="1" fill="#fff" fillOpacity={light} className={s.pop} style={at(i)} />
      ))}
      <path d={bars} fill="none" stroke="#fff" strokeOpacity="var(--bars)" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* ---- Mapped: the drone crosses above the facade map and reads it ---------------------------------------- */

/** No pass washed yet: the map shows the scan's result, every planned panel pending, the debris shaded. */
const SCANNED = new Float32Array(CELLS.length);

/** Where each debris zone sits on the map, as shares of its box: a mark the scan line sets off as it passes. */
const MARKS = BLOBS.map((b) => {
  const east = b.face === "E";
  const left = east ? FACADE_MAP_SIZE.width - (MAP.east.cols + MAP.roof.cols + 1.2) * FACADE_MAP_SIZE.cell : 0;
  const x = left + (b.u / (east ? D : W)) * (east ? MAP.east.cols : MAP.north.cols) * FACADE_MAP_SIZE.cell;
  return { x: x / FACADE_MAP_SIZE.width, y: 1 - b.v / (FLOORS * FLOOR_H) };
});

/** Seven months, a visit in every second one. */
const MONTHS = [
  { day: "J", kind: "found" },
  { day: "F", kind: "off" },
  { day: "M", kind: "clean" },
  { day: "A", kind: "off" },
  { day: "M", kind: "scan" },
  { day: "J", kind: "off" },
  { day: "J", kind: "scan" },
] as const;

const DAY = {
  found: "bg-debris text-white",
  scan: "bg-tint text-accent",
  clean: "bg-accent text-white",
  off: "text-border-strong shadow-[inset_0_0_0_1px_var(--color-line)]",
} as const;

export function ScanScene() {
  return (
    <ChapterScene className={`${s.scene} ${s.scan}`}>
      <div aria-hidden="true" className={`${s.ground} ground-glass`}>
        <Glazing cols={7} rows={5} lit={[[1, 0, 0.1], [4, 1, 0.12], [6, 0, 0.14], [0, 3, 0.08], [6, 3, 0.22], [2, 4, 0.12], [5, 4, 0.2]]} />
        {/* The flight line is the map's own width, so the drone and the line under it move as one. */}
        <div className={s.flight}>
          <Drawing ground="accent" viewBox="-90 -26 180 110" className={s.scout}>
            <path d="M-3 24-34 84H34L3 24Z" fill="#fff" fillOpacity=".22" className={s.beam} />
            <path d="M0 24V84" stroke="#fff" strokeOpacity=".9" className={s.beam} />
            <Drone scale={0.56} lance={false} />
          </Drawing>
        </div>
      </div>
      <Card order={0} label="The demo building's facade map from its last scan: every planned panel mapped, and three zones of built-up debris shaded and marked." className={s.map}>
        <CardHead title="Facade map" sub={`${project.name}, scanned ${project.scanAge} ago`} />
        <div className="relative mt-4">
          <div className={s.wipe}>
            <FacadeMap cells={SCANNED} version={0} wash={false} debris selected={null} decorative strong />
          </div>
          {MARKS.map((m, i) => (
            <span key={i} className={`${s.mark} ${s.pop}`} style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%`, "--x": m.x.toFixed(3), "--i": i + 5 } as CSSProperties} />
          ))}
          <span className={s.sweep}>
            <span className={s.line} />
          </span>
        </div>
        <FacadeMapAxis />
      </Card>
      <Card order={1} label="Regular visits to the demo building: one every two months, debris found at January's, and March's booked next." className={s.week}>
        <CardHead title="Regular visits" sub="Every two months" />
        <span className="mt-3.5 flex justify-between">
          {MONTHS.map((d, i) => (
            <span key={i} className={`flex size-[1.625rem] items-center justify-center rounded-pill text-caption leading-none ${DAY[d.kind]} ${s.pop}`} style={at(i + 5)}>
              {d.day}
            </span>
          ))}
        </span>
        <span className="mt-3.5 flex items-center justify-between text-caption leading-none">
          <span className="flex items-center gap-2 text-muted">
            <span className="size-2 rounded-pill bg-accent" />
            Next visit
          </span>
          <span className="font-medium">{project.nextClean}</span>
        </span>
      </Card>
      <Card order={2} label="Debris found on the last scan, in three zones." className={s.notice}>
        <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-fit-partly-soft text-debris-text">
          <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M8 3.75v5M8 12v.01" />
          </svg>
        </span>
        <span className="min-w-0 flex-1 text-caption leading-tight">
          <span className="block font-semibold">Debris found on the last scan</span>
          <span className="mt-1.5 flex items-center justify-between gap-3">
            <span className="text-muted">{project.debrisZones} zones</span>
            <DemoTag />
          </span>
        </span>
      </Card>
    </ChapterScene>
  );
}

/* ---- Surfaces: one floor of the glass at a time, in two passes ---------------------------------------- */

const strongest = Math.max(...zones.map((z) => parseInt(z.pressure, 10)));

/** The drone at work, the water running ahead of it. Its box is as wide as the wall and the water lands on the
 *  box's leading edge, so sliding the box slides the drone and the water's edge as one. */
function Washer({ facing, className }: { facing: "left" | "right"; className: string }) {
  const k = 0.7;
  const reach = 84;
  const right = facing === "right";
  const [nx, ny] = [DRONE_AT.nozzle[0] * k, DRONE_AT.nozzle[1] * k];
  const front = nx - reach * k;
  const flip = right ? -1 : 1;
  return (
    <span className={`${s.washer} ${className}`}>
      <Drawing ground="night" viewBox={`${right ? -front - 240 : front} -300 240 360`} className={s.drone}>
        <path d={`M${27 * flip} 14C${27 * flip} -60 ${70 * flip} -120 ${70 * flip} -300`} stroke="var(--d-line)" strokeWidth="2" />
        <path d={`M${(nx - 4) * flip} ${ny}L${front * flip} ${ny - 34}V${ny + 30}Z`} fill="var(--d-water)" fillOpacity=".2" />
        <Drone scale={k} facing={facing} spray reach={reach} />
      </Drawing>
    </span>
  );
}

export function SurfaceScene() {
  return (
    <ChapterScene className={`${s.scene} ${s.surface}`}>
      <div aria-hidden="true" className={`${s.ground} ground-deep`}>
        {/* The glass and what it reflects hold still; the building's frame climbs one floor over them, bringing
            the next floor down into view under its dust, and the drone washes that floor in two passes. */}
        <div className={s.glass} />
        <div className={s.tower}>
          <span className={s.floor}>
            <span className={s.dust} />
            <span className={s.film} />
            <span className={`${s.sheen} ${s.sheenOne}`} />
            <span className={`${s.sheen} ${s.sheenTwo}`} />
          </span>
          <span className={s.frame} />
        </div>
        <Washer facing="left" className={s.first} />
        <Washer facing="right" className={s.second} />
      </div>
      <Card order={0} label="Pressure by surface, in the software's presets: 70 bar on both glass facades, 45 on the roof glazing and 35 on the shopfront." className={s.bars}>
        <CardHead title="Pressure by surface" sub="Presets in the software" />
        <span className="mt-4 grid gap-3">
          {zones.map((z, i) => (
            <span key={z.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 text-caption leading-tight">
              <span className="truncate">{z.name}</span>
              <span className="font-medium">{z.pressure}</span>
              <span className="col-span-2 mt-1.5 block h-2 overflow-hidden rounded-pill bg-sunken forced-colors:outline forced-colors:outline-1 forced-colors:outline-[CanvasText]">
                <span className={`block h-full rounded-pill bg-accent forced-colors:bg-[CanvasText] forced-colors:[forced-color-adjust:none] ${s.grow}`} style={{ ...at(i), width: `${(parseInt(z.pressure, 10) / strongest) * 100}%` }} />
              </span>
            </span>
          ))}
        </span>
      </Card>
      <Card order={1} label="The next surface, as the drone sees it: a laminated skylight, so the pressure drops from 70 to 45 bar." className={s.material}>
        <span className="relative block overflow-hidden rounded-[0.625rem] bg-night">
          <svg viewBox="0 0 252 104" className="block w-full" fill="none" stroke="var(--color-accent-on-dark)" strokeWidth="1" aria-hidden="true">
            <path d="M58 22h136l34 64H24z" fill="var(--color-accent-on-night)" fillOpacity=".55" strokeWidth="1.5" />
            <path d="M92 22 75 86M126 22v64M160 22l17 64M43.5 49h165" />
            <path d="M98 27 88 45h-16l10-18zM166 54l5 26h-34V54z" fill="#fff" fillOpacity=".2" stroke="none" />
            <path d="M12 26V12h14M226 12h14v14M240 78v14h-14M26 92H12V78" stroke="#fff" strokeWidth="1.5" />
          </svg>
        </span>
        <span className="mt-3.5 flex items-start justify-between gap-3">
          <span className="min-w-0">
            <span className="block text-caption leading-tight text-muted">Next surface</span>
            <span className="mt-1 block text-[0.9375rem] font-semibold leading-tight tracking-[-0.02em]">{zones[2].surface}</span>
          </span>
          <DemoTag />
        </span>
        <span className="mt-3 flex items-baseline gap-2 font-display text-[1.75rem] leading-none tracking-[-0.03em]">
          <span className="text-muted">{parseInt(zones[0].pressure, 10)}</span>
          <svg viewBox="0 0 16 16" className="size-4 self-center text-muted" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2.5 8h11M9.5 4l4 4-4 4" />
          </svg>
          <span className="text-accent">{zones[2].pressure}</span>
        </span>
      </Card>
      <Card order={2} label="Two passes on every floor: across, then back." className={s.passes}>
        <span className="flex items-center justify-between gap-3">
          <span className="text-caption font-semibold leading-tight">Two passes a floor</span>
          <DemoTag />
        </span>
        <span className="mt-2.5 grid grid-cols-2 gap-1.5">
          <span className="block h-2 overflow-hidden rounded-pill bg-sunken">
            <span className={`${s.fillOne} block h-full rounded-pill bg-water`} />
          </span>
          <span className="block h-2 overflow-hidden rounded-pill bg-sunken">
            <span className={`${s.fillTwo} block h-full rounded-pill bg-accent`} />
          </span>
        </span>
      </Card>
    </ChapterScene>
  );
}

/* ---- Record: washed and logged, the drone back on the trailer, the clock running to the next clean ------------ */

/** The dial's marks: one a minute, a longer one on the hour. */
const TICKS = Array.from({ length: 60 }, (_, i) => {
  const a = (i / 60) * Math.PI * 2;
  const hour = i % 5 === 0;
  const p = (r: number) => `${(120 + Math.sin(a) * r).toFixed(1)} ${(120 - Math.cos(a) * r).toFixed(1)}`;
  return { hour, d: `M${p(hour ? 101 : 105)}L${p(110)}` };
});

/** The next clean's hour on the dial, and the run from noon round to it. */
const HOUR = parseInt(project.nextClean.slice(-5), 10);
const DIAL_R = 91;
const hourAt = (h: number, r: number) => [120 + Math.sin((h / 12) * Math.PI * 2) * r, 120 - Math.cos((h / 12) * Math.PI * 2) * r].map((n) => n.toFixed(1)).join(" ");

/** The panels washed in each zone, counted off the demo model. */
const WASHED = zones.map((z) => ({ id: z.id, name: z.name, panels: CELLS.filter((c) => c.zone === z.id).length }));
const most = Math.max(...WASHED.map((z) => z.panels));

export function RecordScene() {
  const [hx, hy] = hourAt(HOUR, DIAL_R).split(" ");
  return (
    <ChapterScene className={`${s.scene} ${s.record}`}>
      <div aria-hidden="true" className={`${s.ground} ${s.sky}`}>
        <Glazing cols={7} rows={4} lit={[[0, 0, 0.5], [3, 1, 0.35], [6, 0, 0.45], [1, 2, 0.35], [2, 3, 0.4]]} />
        {/* The hours spreading from the dial, drawn about its own centre. */}
        <span className={s.rings}>
          <svg viewBox="-300 -300 600 600" className="size-full overflow-visible" fill="none" stroke="#fff">
            {[150, 190, 240, 300, 370].map((r, i) => (
              <circle key={r} r={r} strokeOpacity={0.9 - i * 0.15} />
            ))}
          </svg>
        </span>
        <Drawing ground="light" viewBox="0 0 588 190" className={s.home}>
          <path d="M-400 166H1000" stroke="var(--d-line)" strokeWidth="2" />
          <Trailer x={112} y={166} scale={1.24} load="packed" />
        </Drawing>
      </div>
      <Card order={0} label="The clean history: the last clean's panels by zone, the most on the north facade, then the east." className={s.history}>
        <CardHead title="Clean history" sub="Last clean, panels washed" />
        <span className="mt-4 grid gap-3">
          {WASHED.map((z, i) => (
            <span key={z.id} className="grid grid-cols-[9.25rem_minmax(0,1fr)_auto] items-center gap-x-3 text-caption leading-tight">
              <span className="truncate">{z.name}</span>
              <span className="block h-2 overflow-hidden rounded-pill bg-sunken">
                <span className={`block h-full rounded-pill bg-accent ${s.grow}`} style={{ ...at(i), width: `${(z.panels / most) * 100}%` }} />
              </span>
              <span className="min-w-6 text-right font-medium tabular-nums">{z.panels}</span>
            </span>
          ))}
        </span>
      </Card>
      <Card order={1} label={`The next clean, on a clock face: ${project.nextClean}.`} night className={s.dial}>
        <svg viewBox="0 0 240 240" className="absolute inset-0 size-full" fill="none" strokeLinecap="round" aria-hidden="true">
          {TICKS.map((t, i) => (
            <path key={i} d={t.d} stroke="#fff" strokeOpacity={t.hour ? 0.75 : 0.28} strokeWidth={t.hour ? 1.5 : 1} />
          ))}
          <circle cx="120" cy="120" r={DIAL_R} stroke="#fff" strokeOpacity=".12" strokeWidth="4" />
          <path d={`M${hourAt(0, DIAL_R)}A${DIAL_R} ${DIAL_R} 0 1 1 ${hourAt(HOUR, DIAL_R)}`} stroke="var(--color-accent-on-dark)" strokeWidth="4" pathLength="1" className={s.arc} />
          <circle cx={hx} cy={hy} r="7" fill="var(--color-accent-on-dark)" className={s.due} />
          <circle cx={hx} cy={hy} r="7" fill="var(--color-night)" stroke="var(--color-accent-on-dark)" strokeWidth="3" />
          <g className={s.hand} style={{ "--turn": `${HOUR * 30}deg` } as CSSProperties}>
            <circle cx="120" cy={120 - DIAL_R} r="4.5" fill="#fff" />
          </g>
        </svg>
        <span className="relative text-small leading-none text-fg-muted">Next clean</span>
        <span className="relative mt-2.5 whitespace-nowrap font-display text-[2rem] leading-none tracking-[-0.03em] text-white">{project.nextClean}</span>
        <DemoTag on="dark" solid className="relative mt-3" />
      </Card>
      <Card order={2} label="The clean is complete, every planned panel done." className={s.notice}>
        <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-accent text-white">
          <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3.75 8.5 2.75 2.75L12.25 5" />
          </svg>
        </span>
        <span className="flex-1 text-caption leading-tight">
          <span className="block font-semibold">Clean complete</span>
          <span className="mt-1.5 flex items-center justify-between gap-3">
            <span className="whitespace-nowrap text-muted">
              {CELLS.length} of {CELLS.length} panels
            </span>
            <DemoTag />
          </span>
        </span>
      </Card>
    </ChapterScene>
  );
}
