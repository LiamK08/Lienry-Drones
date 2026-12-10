"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { FACADE_MAP_SIZE, FACADE_PENDING_STRONG, FacadeMap, FacadeMapAxis } from "@/components/software/FacadeMap";
import { CELLS } from "@/components/three/software/dims";
import { project, solarZones, zones } from "@/content/software";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { Button } from "@/components/ui/Button";
import { useWash, WashSurface } from "@/components/home/WashMap";
import { NextStep } from "@/components/home/NextStep";
import { sceneAt, story, usePageVisible, useSceneClock, type PressPhase } from "@/components/home/useScenes";

// Small coded product panels for the home page: the reason cards show one when a card opens, and the
// step stage shows one beside each step, as the reference shows short screen recordings there. They
// are drawn in code from demo data (each says so), never imagery, and under reduced motion they stand
// in their finished state. Nothing in them counts up: bars widen and rows appear, the figures are fixed.

/**
 * The beat a panel has reached: 0 when it is not shown, then one more every `ms` while it is, up to
 * `beats`. Under reduced motion every panel stands finished, shown or not, so nothing in it changes.
 */
function useBeat(beats: number, active: boolean, ms: number) {
  // Read as a store with a false server snapshot, so hydration always renders beat 0 and the finished
  // state follows on the next render.
  const reduce = usePrefersReducedMotion();
  const [beat, setBeat] = useState(0);
  const finished = !!reduce;
  useEffect(() => {
    if (!active || reduce) return;
    let n = 0;
    const t = window.setInterval(() => {
      n += 1;
      setBeat(n);
      if (n >= beats) window.clearInterval(t);
    }, ms);
    return () => {
      window.clearInterval(t);
      setBeat(0);
    };
  }, [active, reduce, beats, ms]);
  return finished ? beats : active ? beat : 0;
}

const appear = "transition-[opacity] duration-500 ease-instrument motion-reduce:transition-none";
const shown = (on: boolean) => (on ? "opacity-100" : "opacity-0");

/** A row's mark: a tick (or the debris sign), or, while its step is still to come, an empty ring. */
export function Tick({ tone = "accent", waiting = false }: { tone?: "accent" | "debris"; waiting?: boolean }) {
  const fill = waiting ? "border border-line bg-white text-transparent" : tone === "accent" ? "border border-transparent bg-tint text-accent" : "border border-transparent bg-fit-partly-soft text-debris-text";
  return (
    <span aria-hidden="true" className={`flex size-5 shrink-0 items-center justify-center rounded-pill transition-[background-color,border-color,color] duration-500 motion-reduce:transition-none ${fill}`}>
      <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {tone === "accent" ? <path d="m4 8.5 2.5 2.5L12 5.5" /> : <path d="M8 4.5v4.5M8 11.5v.01" />}
      </svg>
    </span>
  );
}

// The shell's sizes: the step stage's panel fills its stage; a reason card's panel is 280 by 216 (240
// tall from 1024); a feature row's still card (RowPanel) is 256 by 216 at every width, so on a row's
// 3:2 picture it covers no more of the subject than it must.
export const shellSizes = {
  stage: "h-full w-full p-5",
  card: "h-[13.5rem] w-full max-w-[17.5rem] p-4 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.45)] lg:h-[15rem]",
  row: "h-[13.5rem] w-full max-w-[16rem] p-4 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.45)]",
} as const;
export type ShellSize = keyof typeof shellSizes;

/**
 * The panel's shell: a white card with a title, a muted line and the Demo data tag, then its body. A
 * panel the visitor works (`interactive`) is a labelled group; the others are one image each.
 */
export function Shell({ label, title, sub, size, interactive = false, dim = false, headClassName = "", children }: { label: string; title: string; sub?: string; size: ShellSize; interactive?: boolean; dim?: boolean; headClassName?: string; children: ReactNode }) {
  // `dim`: the blank between two scenes of a story, everything but the Demo data tag faded out.
  // `headClassName`: on the title and sub beside the tag (the split hero's cards bring them in after it).
  const fade = `transition-opacity duration-200 ease-instrument motion-reduce:transition-none ${dim ? "opacity-0" : ""}`;
  return (
    <div
      data-ui=""
      data-demo=""
      role={interactive ? "group" : "img"}
      aria-label={`${label} Demo data.`}
      className={`group/wash flex flex-col overflow-hidden rounded-card bg-white text-ink forced-colors:outline forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-[CanvasText] ${shellSizes[size]}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className={`min-w-0 ${fade} ${headClassName}`}>
          <span className={`block font-semibold leading-tight tracking-[-0.02em] ${size === "stage" ? "text-body" : "text-small"}`}>{title}</span>
          {sub ? <span className="mt-0.5 block text-caption leading-tight text-muted">{sub}</span> : null}
        </span>
        <span className="shrink-0 rounded-hard border border-line px-1.5 py-0.5 text-[0.6875rem] leading-none text-muted">Demo data</span>
      </div>
      <div className={`mt-4 flex min-h-0 flex-1 flex-col ${fade}`}>{children}</div>
    </div>
  );
}

export function Bar({ to, tone = "accent" }: { to: number; tone?: "accent" | "debris" }) {
  return (
    <span className="block h-1.5 overflow-hidden rounded-pill bg-sunken">
      <span className={`block h-full rounded-pill transition-[width] duration-700 ease-instrument motion-reduce:transition-none ${tone === "accent" ? "bg-accent" : "bg-debris"}`} style={{ width: `${to}%` }} />
    </span>
  );
}

/**
 * A panel's checklist: each row arrives on its beat. On the step stage (`waiting`) every row is there
 * from the first beat, muted with an empty ring, and ticks off on its beat, so no panel opens empty.
 */
export function Rows({ items, beat, from = 1, waiting = false }: { items: { text: string; note?: string; tone?: "accent" | "debris" }[]; beat: number; from?: number; waiting?: boolean }) {
  return (
    <ul className="flex flex-col">
      {items.map((r, i) => {
        const on = beat >= from + i;
        return (
          <li key={r.text} className={`flex items-center gap-2.5 border-b border-line py-2 text-caption leading-tight last:border-b-0 ${waiting ? "" : `${appear} ${shown(on)}`}`}>
            <Tick tone={r.tone} waiting={waiting && !on} />
            <span className={`min-w-0 flex-1 ${waiting ? `transition-colors duration-500 motion-reduce:transition-none ${on ? "text-ink" : "text-muted"}` : ""}`}>{r.text}</span>
            {r.note ? <span className="shrink-0 text-muted">{r.note}</span> : null}
          </li>
        );
      })}
    </ul>
  );
}

// The reason cards' panels, by the card's icon.

function NobodyAtHeight({ beat }: { beat: number }) {
  return (
    <Shell size="card" label="A clean in progress on the north facade with nobody at height." title="Clean in progress" sub="North facade · Level 9">
      <Rows beat={beat} items={[{ text: "Drone on its tether" }, { text: "Water fed from the dock" }, { text: "Nobody at height" }]} />
      <span className="mt-auto">
        <Bar to={beat >= 4 ? 64 : beat >= 1 ? 30 : 6} />
      </span>
    </Shell>
  );
}

function MoreOften({ beat, size = "card" }: { beat: number; size?: ShellSize }) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return (
    <Shell size={size} label="A week of re-scans every two days, one finding debris." title="Re-scan schedule" sub="Every two days">
      <span className="grid grid-cols-7 gap-1 text-center">
        {days.map((d, i) => {
          const scan = i % 2 === 0;
          const lit = scan && beat >= i / 2 + 1;
          const dirty = i === 4;
          return (
            <span key={d} className="flex flex-col items-center gap-1.5">
              <span className="text-[0.6875rem] leading-none text-muted">{d.slice(0, 1)}</span>
              <span className={`flex size-6 items-center justify-center rounded-pill border transition-[background-color,border-color] duration-500 motion-reduce:transition-none ${lit ? (dirty ? "border-debris bg-fit-partly-soft" : "border-accent bg-tint") : "border-line"}`}>
                {scan ? <span className={`size-1.5 rounded-pill ${lit ? (dirty ? "bg-debris" : "bg-accent") : "bg-line"}`} /> : null}
              </span>
            </span>
          );
        })}
      </span>
      <span className="mt-auto">
        <Rows beat={beat} from={4} items={[{ text: "Debris found on the last scan", tone: "debris" }, { text: "Next clean", note: project.nextClean }]} />
      </span>
    </Shell>
  );
}

function RightPressure({ beat, size = "card", solarFirst = false }: { beat: number; size?: ShellSize; solarFirst?: boolean }) {
  // The software's own presets (src/content/software.ts): each surface's bar against the strongest.
  // `solarFirst` (the /solar row) lists the solar glass first.
  const building = zones.filter((z) => z.id !== "east");
  const rows = (solarFirst ? [solarZones[0], ...building] : [...building, solarZones[0]]).map((z) => ({ name: z.surface, preset: z.preset, bar: parseInt(z.pressure, 10) }));
  const top = Math.max(...rows.map((r) => r.bar));
  return (
    <Shell size={size} label="Water pressure set for each surface by its preset, gentlest on solar glass." title="Pressure by surface" sub="Presets in the software">
      <ul className="flex flex-1 flex-col justify-between">
        {rows.map((r, i) => (
          <li key={r.name} className="grid grid-cols-[minmax(0,1fr)_4.5rem] items-center gap-x-2 text-caption leading-tight">
            <span className="truncate">{r.name}</span>
            <span className={`text-right text-muted ${appear} ${shown(beat >= i + 1)}`}>{r.preset.split(",")[0]}</span>
            <span className="col-span-2 mt-1">
              <Bar to={beat >= i + 1 ? (r.bar / top) * 100 : 0} />
            </span>
          </li>
        ))}
      </ul>
    </Shell>
  );
}

function FromAnywhere({ beat }: { beat: number }) {
  const areas = ["Driveway", "Solar panels", "Windows"];
  const started = beat >= 4;
  return (
    <Shell size="card" label="The phone app with three areas ticked and a clean started." title="Choose what to clean" sub="Home system app">
      <ul className="flex flex-col gap-1.5">
        {areas.map((a, i) => {
          const on = beat >= i + 1;
          return (
            <li key={a} className={`flex items-center gap-2.5 rounded-[0.5rem] border px-2.5 py-1.5 text-caption transition-[border-color,background-color] duration-300 motion-reduce:transition-none ${on ? "border-accent/40 bg-tint" : "border-line"}`}>
              <span className={`flex size-4 items-center justify-center rounded-hard border transition-[background-color,border-color] duration-300 motion-reduce:transition-none ${on ? "border-accent bg-accent text-white" : "border-border-strong"}`}>
                {on ? (
                  <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m4 8.5 2.5 2.5L12 5.5" />
                  </svg>
                ) : null}
              </span>
              {a}
            </li>
          );
        })}
      </ul>
      <span className={`mt-auto flex h-9 items-center justify-center rounded-pill text-caption font-medium transition-[background-color,color] duration-300 motion-reduce:transition-none ${started ? "bg-tint text-accent" : "bg-accent text-white"}`}>
        {started ? "Cleaning the driveway" : "Start clean"}
      </span>
    </Shell>
  );
}

function OnRecord({ beat }: { beat: number }) {
  return (
    <Shell size="card" label="The clean history: three zones washed and the next clean due." title="Clean history" sub="Desktop software">
      <Rows
        beat={beat}
        items={[
          { text: "North facade", note: "Washed" },
          { text: "East facade", note: "Washed" },
          { text: "Roof glazing", note: "Washed" },
        ]}
      />
      <span className={`mt-auto flex items-center justify-between rounded-[0.5rem] bg-paper px-2.5 py-2 text-caption ${appear} ${shown(beat >= 4)}`}>
        <span className="text-muted">Next clean</span>
        <span className="font-medium">{project.nextClean}</span>
      </span>
    </Shell>
  );
}

const CARD_PANELS = { shield: NobodyAtHeight, repeat: MoreOften, sliders: RightPressure, phone: FromAnywhere, record: OnRecord } as const;
export type CardPanelId = keyof typeof CARD_PANELS;

/** A reason card's panel, playing while `active` (its card is open, or on screen on a phone). */
export function CardPanel({ id, active }: { id: CardPanelId; active: boolean }) {
  const beat = useBeat(5, active, 650);
  const Panel = CARD_PANELS[id];
  return <Panel beat={beat} />;
}

/**
 * A reason card's panel standing still at its final beat (no interval, nothing to play), at the feature
 * row's card size: RowPanel lays it over a row's picture. "repeat" is the re-scan week, "sliders" the
 * pressure by surface; `solarFirst` lists the solar glass first in the pressure panel.
 */
export function CardPanelStill({ id, solarFirst = false }: { id: "repeat" | "sliders"; solarFirst?: boolean }) {
  return id === "repeat" ? <MoreOften beat={5} size="row" /> : <RightPressure beat={5} size="row" solarFirst={solarFirst} />;
}

// The step stage's panels: one record, the software's demo building (src/content/software.ts), followed
// through the five steps on the window's own facade map, each step opening where the last one ended.
// Each step tells a short story in two scenes over its 9s (StepTimer): the first ends on a Next step
// bar that a coded pointer presses, then, after a 250ms blank, the second shows what the press did.

const NONE = new Float32Array(CELLS.length);
const ALL = new Float32Array(CELLS.length).fill(1);

// The two scenes: the first's row ticks, the pointer sets off at 1.3s and presses at 1.9s; the second's
// five beats run 800ms apart and it stays until the step ends (3300 + 250 + 5450 = the step's 9s).
const STAGE_STORY = story([
  { ms: 3300, items: 1, first: 400, press: 1300 },
  { ms: 5450, items: 5, first: 300, gap: 800 },
]);

/** Where a step's story is: the scene on screen (null in the blank), the first scene's row and press, the second's beat. */
type Play = { scene: 1 | 2 | null; n: number; phase: PressPhase; beat: number; pointer: boolean };

/**
 * The stage's shell: the step's title and the Demo data tag, the demo building, the step's status
 * (with a note beside it), then the map and the step's rows. The map's box keeps its size while the
 * map itself is not mounted, so every panel is the same height whichever step is shown. The first
 * scene's foot (`first`, its Next step bar) and the second's share one cell, so the panel keeps its
 * height through the story; in the blank between them the panel's content fades out.
 */
function Stage({ label, title, status, widest, aside, interactive, map, below, play, first, children }: { label: string; title: string; status: string; widest?: string; aside?: ReactNode; interactive?: boolean; map: ReactNode; below?: ReactNode; play: Play; first?: ReactNode; children: ReactNode }) {
  const one = play.scene === 1 || (play.scene === null && play.beat === 0);
  return (
    <Shell size="stage" label={label} title={title} sub={project.name} interactive={interactive} dim={play.scene === null}>
      <span className="-mt-2 mb-3 flex min-w-0 items-center justify-between gap-3">
        {/* A status that changes keeps the width of its widest wording, so the note beside it never rewraps. */}
        <span className="[display:inline-grid] shrink-0 justify-items-center rounded-pill bg-tint px-2 py-0.5 text-[0.6875rem] font-medium leading-tight text-accent">
          <span className="[grid-area:1/1]">{status}</span>
          {widest ? (
            <span aria-hidden="true" className="invisible [grid-area:1/1]">
              {widest}
            </span>
          ) : null}
        </span>
        {aside ? <span className="min-w-0 text-right text-caption leading-tight text-muted">{aside}</span> : null}
      </span>
      <span className="block" style={{ aspectRatio: `${FACADE_MAP_SIZE.width} / ${FACADE_MAP_SIZE.height}` }}>
        {map}
      </span>
      {/* The blocks named as the software window names them; drawn with or without the map, so every
          panel keeps one height. */}
      <FacadeMapAxis />
      {below}
      <span className="mt-auto grid pt-3">
        <span className={`self-end [grid-area:1/1] ${first && one ? "invisible" : ""}`}>{children}</span>
        {first ? (
          <span aria-hidden="true" className={`self-end [grid-area:1/1] ${one ? "" : "invisible"}`}>
            {first}
          </span>
        ) : null}
      </span>
    </Shell>
  );
}

/** A first scene's foot: its row, ticking on its beat, over the Next step bar. */
function FirstFoot({ row, play, ...bar }: { row?: string; play: Play; lead: string; then: string; action: string; done: string }) {
  return (
    <span className="flex flex-col gap-2">
      {row ? <Rows waiting beat={play.n} items={[{ text: row }]} /> : null}
      <NextStep size="stage" phase={play.phase} pointer={play.pointer} {...bar} />
    </span>
  );
}

function Scan({ play, map }: { play: Play; map: boolean }) {
  // Every floor is drawn from the first beat, in outline: once the scan starts it maps the building floor
  // by floor from the top, its line moving down as each floor fills in.
  const { beat } = play;
  const reach = Math.min(1, beat / 4);
  const scanning = play.scene === 2;
  return (
    <Stage
      play={play}
      label="The scan started from the panel, then mapping the demo building floor by floor into a model."
      title={scanning ? "Scanning the building" : "Ready to scan"}
      status={beat >= 5 ? "Model ready" : scanning ? "Scanning" : "Ready"}
      widest="Model ready"
      map={
        map ? (
          <span className="relative block">
            <FacadeMap cells={NONE} version={0} wash={false} debris={false} selected={null} reach={reach} ease strong />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 [container-type:size]">
              <span
                className={`absolute inset-x-0 top-0 -mt-px h-0.5 rounded-pill bg-accent transition-[translate,opacity] duration-700 ease-instrument motion-reduce:transition-none ${scanning && reach < 1 ? "opacity-100" : "opacity-0"}`}
                style={{ translate: `0 calc(${reach} * 100cqh)` }}
              />
            </span>
          </span>
        ) : null
      }
      first={<FirstFoot play={play} row="Drone on its tether" lead="Scan the building" then="Floor by floor" action="Start scan" done="Scanning" />}
    >
      <Rows waiting beat={beat} from={4} items={[{ text: "Structure and dimensions mapped" }, { text: "Model built from the scan" }]} />
    </Stage>
  );
}

function Plan({ play, map }: { play: Play; map: boolean }) {
  // Approved, each beat lights the next zone of the route on the map and names its surface, preset and pressure.
  const { beat } = play;
  const planned = play.scene === 2;
  const z = zones[Math.min(zones.length - 1, Math.max(0, beat - 1))];
  return (
    <Stage
      play={play}
      label="The wash plan approved from the panel, then each zone of the demo building lit in turn with its surface, preset and pressure."
      title="Wash plan"
      status={planned ? "Planned" : "Draft"}
      widest="Planned"
      map={map ? <FacadeMap cells={NONE} version={0} wash={false} debris={false} selected={null} lit={planned && beat >= 1 ? z.id : null} ease strong /> : null}
      first={<FirstFoot play={play} row={`${zones.length} zones on one route`} lead="Approve the plan" then="Zone by zone" action="Approve" done="Approved" />}
    >
      <span className="flex items-center justify-between gap-3 rounded-[0.5rem] bg-paper px-3 py-2 text-caption leading-tight">
        <span className="min-w-0">
          <span className="block font-medium">{z.name}</span>
          <span className="block text-muted">{z.surface}</span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block">{z.preset}</span>
          <span className="block text-muted">{z.pressure}</span>
        </span>
      </span>
      <span className="mt-2 block text-right text-[0.6875rem] text-muted">
        Zone {z.order} of {zones.length}
      </span>
    </Stage>
  );
}

/** The map's key on the hands-on clean: the cell states, and the debris the two passes wash off. */
const LEGEND = [
  { label: "To wash", swatch: FACADE_PENDING_STRONG },
  { label: "One pass", swatch: "var(--color-map-half)" },
  { label: "Washed", swatch: "var(--color-glass)" },
  { label: "Debris", swatch: "var(--color-debris)" },
] as const;

/**
 * Step 03, hands-on: once the Next step bar is pressed the drone runs the route itself while the step
 * plays, and the visitor can take over at any moment, the first scene included, and wash the map
 * themselves (WashMap.tsx). The count is plain text that changes only with the visitor's input.
 */
function Clean({ active, map, play, onWash }: { active: boolean; map: boolean; play: Play; onWash?: (done: boolean | null) => void }) {
  const reduce = usePrefersReducedMotion();
  const wash = useWash({ active: active && play.scene === 2, reduce, onWash });
  const keys = useId();
  // The visitor washing in the first scene skips to the second at once, with no blank.
  const shown: Play = wash.engaged ? { ...play, scene: 2 } : play;
  const line = wash.engaged ? (wash.complete ? "All panels washed" : `${wash.washed} of ${wash.total} panels washed`) : wash.running ? `Now washing ${wash.running}` : wash.paused ? `Paused on ${wash.paused}` : wash.finished ? "Every zone washed" : "Ready to wash";
  return (
    <Stage
      play={shown}
      interactive
      label="Wash the demo building yourself: drag across a floor or tap one, or use the arrow keys."
      title="Washing the building"
      status={wash.complete ? "Clean complete" : wash.engaged || wash.running ? "Washing" : wash.paused ? "Paused" : "Ready"}
      widest="Clean complete"
      aside={
        // Hidden, not removed, once the visitor has washed it all: on a phone it wraps, and the stage keeps its height.
        <span className={wash.engaged && wash.complete ? "invisible" : undefined}>
          <span className="group-has-[[role=slider]:focus-visible]/wash:hidden">Drag or tap a floor to wash it</span>
          <span className="hidden group-has-[[role=slider]:focus-visible]/wash:inline">Arrow keys wash a floor</span>
        </span>
      }
      map={
        map ? (
          <>
            <WashSurface wash={wash} label="Wash the demo facade" describedBy={keys} />
            <span id={keys} className="sr-only">
              Drag across a floor, or tap one, to give it a pass. Each floor takes two passes. Right arrow gives the next floor a pass, left arrow steps back, Home starts again and End washes every floor.
            </span>
          </>
        ) : null
      }
      below={
        <span aria-hidden="true" className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[0.6875rem] leading-tight text-muted">
          {LEGEND.map((k) => (
            <span key={k.label} className="inline-flex items-center gap-1.5">
              <span className="size-2 forced-colors:forced-color-adjust-none" style={{ background: k.swatch }} />
              {k.label}
            </span>
          ))}
        </span>
      }
      first={<FirstFoot play={shown} lead="Wash the building" then="Two passes a floor" action="Start clean" done="Washing" />}
    >
      <span className="flex min-h-8 items-center justify-between gap-3 text-caption">
        <span className="min-w-0 leading-tight">{line}</span>
        {wash.engaged ? (
          <Button variant="secondary" size="sm" onClick={wash.reset} className="shrink-0">
            {wash.complete ? "Wash again" : "Reset"}
          </Button>
        ) : null}
      </span>
      <span className="mt-2 block">
        <Bar to={(wash.washed / wash.total) * 100} />
      </span>
    </Stage>
  );
}

function Check({ play, map }: { play: Play; map: boolean }) {
  const { beat } = play;
  const done = play.scene === 2;
  return (
    <Stage
      play={play}
      label="The re-scan started from the panel, then shading the zones of the demo building where debris has built up."
      title="Re-scan"
      status={done ? "Scanned today" : `Last scan ${project.scanAge} ago`}
      widest={`Last scan ${project.scanAge} ago`}
      map={map ? <FacadeMap cells={NONE} version={0} wash={false} debris={done && beat >= 2} selected={null} ease debrisLayer strong /> : null}
      first={<FirstFoot play={play} row="Re-scan due every two days" lead="Re-scan the facade" then="Looking for debris" action="Re-scan" done="Scanning" />}
    >
      <Rows waiting beat={beat} from={3} items={[{ text: `Debris on ${project.debrisZones} areas`, tone: "debris" }, { text: "Added to the next clean" }]} />
    </Stage>
  );
}

function Report({ play, map }: { play: Play; map: boolean }) {
  const { beat } = play;
  const filed = play.scene === 2;
  return (
    <Stage
      play={play}
      label="The drone back on its dock and the clean report filed from the panel: every zone of the demo building washed, the debris the re-scan found queued, and the next clean due."
      title={filed ? "Clean report" : "Back on the dock"}
      status={filed ? "On record" : "Docked"}
      widest="On record"
      map={map ? <FacadeMap cells={ALL} version={1} wash debris={false} selected={null} strong /> : null}
      first={<FirstFoot play={play} row="Drone back on its dock" lead="File the report" then="Now on record" action="File report" done="Filed" />}
    >
      <Rows waiting beat={beat} items={[{ text: `Washed: ${zones.length} zones` }, { text: `Debris on ${project.debrisZones} areas, queued`, tone: "debris" }, { text: "Next clean", note: project.nextClean }]} />
    </Stage>
  );
}

const BEAT_PANELS = { scan: Scan, plan: Plan, check: Check, report: Report } as const;
export type StagePanelId = keyof typeof BEAT_PANELS | "clean";

/**
 * A step's story as it plays: running while its step is shown on screen, the tab is visible and the
 * stage is not held, back at its start once the step is left. Under reduced motion it stands in its
 * second scene, finished, with no pointer.
 */
function useStagePlay(active: boolean, held: boolean, fading: boolean, epoch: number): Play {
  const reduce = !!usePrefersReducedMotion();
  const visible = usePageVisible();
  // A panel fading out keeps where it got to, and starts again only once it is wholly hidden.
  const now = useSceneClock(STAGE_STORY.cues, { run: active && !held && visible && !reduce, reset: !active && !fading, epoch });
  const one = sceneAt(STAGE_STORY, now, 0, reduce);
  const two = sceneAt(STAGE_STORY, now, 1, reduce);
  // A hold that lands in the blank between the scenes keeps the first scene, finished, on screen.
  return { scene: two.shown ? 2 : one.shown || held ? 1 : null, n: one.n, phase: one.phase, beat: two.n, pointer: !reduce };
}

/**
 * A step's panel on the stage, playing its story while its step is shown and `held` is false (the
 * pointer on the stage or the keyboard in the steps, as the step's timer holds), and from its start again
 * with each new `epoch` (its tab picked again, which restarts the step's timer); a panel `fading` out holds
 * where it got to, so it never jumps back to its start in view. `map` mounts the facade
 * map (the shown step and the one fading out), so the page does not keep five maps of 320 cells alive.
 * The clean's panel is the visitor's to work; `onWash` hears each change they make to it, and whether
 * the map is all washed (null when a gesture the page took is undone).
 */
export function StagePanel({ id, active, held = false, fading = false, epoch = 0, map, onWash }: { id: StagePanelId; active: boolean; held?: boolean; fading?: boolean; epoch?: number; map: boolean; onWash?: (done: boolean | null) => void }) {
  const play = useStagePlay(active, held, fading, epoch);
  if (id === "clean") return <Clean active={active} map={map} play={play} onWash={onWash} />;
  const Panel = BEAT_PANELS[id];
  return <Panel play={play} map={map} />;
}
