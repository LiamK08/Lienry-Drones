"use client";

import { useMemo, useState, type ReactNode } from "react";
import { project, solarZones, zones } from "@/content/software";
import { useOnScreen, usePrefersReducedMotion } from "@/lib/hooks";
import { Bar, Tick, type CardPanelId } from "@/components/home/DemoPanels";
import { NextStep } from "@/components/home/NextStep";
import { sceneAt, story, usePageVisible, useSceneClock, type PressPhase, type SceneSpec } from "@/components/home/useScenes";

// The reason cards' panels from 1200 up: each plays a short story in the software's demo model while its
// card is open (about 10s a loop, three scenes of about 3s with a 250ms blank between them). The first
// scene ends on a Next step bar that a coded pointer presses; the scenes after it show what the press
// did, their rows and tags arriving 225ms apart. All of it is demo data, drawn in code, and the panel is
// one image to assistive technology. Under reduced motion each stands in its last scene, finished, with
// no pointer. Below 1200 the cards keep their one-scene panels (DemoPanels' CardPanel).

/** A row: what it is, and a muted note or a small tag on its right; `waiting` rings it instead of ticking it. */
type Item = { text: string; note?: string; tag?: string; tone?: "accent" | "debris" | "muted"; waiting?: boolean };

function Tag({ tone = "accent", children }: { tone?: Item["tone"]; children: ReactNode }) {
  const fill = tone === "debris" ? "bg-fit-partly-soft text-debris-text" : tone === "muted" ? "border border-line text-muted" : "bg-tint text-accent";
  return <span className={`shrink-0 rounded-hard px-1.5 py-[0.1875rem] text-[0.6875rem] font-medium leading-none ${fill}`}>{children}</span>;
}

/**
 * Rows that arrive one by one (`n` so far), each fading in from 4px below. `fill`: the rows are the scene's
 * last block, so they share the panel's height down to its foot (a panel is as tall as its tallest scene).
 */
function Lines({ items, n, tick = true, fill = false }: { items: Item[]; n: number; tick?: boolean; fill?: boolean }) {
  return (
    <ul className={`flex flex-col ${fill ? "flex-1" : ""}`}>
      {items.map((r, i) => (
        <li
          key={r.text}
          className={`flex min-h-[2.125rem] items-center gap-2 ${fill ? "flex-1" : ""} border-b border-line text-caption leading-tight transition-[opacity,translate] duration-300 ease-settle last:border-b-0 motion-reduce:transition-none ${n > i ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"}`}
        >
          {tick ? <Tick tone={r.tone === "debris" ? "debris" : "accent"} waiting={r.waiting} /> : null}
          <span className="min-w-0 flex-1 truncate">{r.text}</span>
          {r.note ? <span className="shrink-0 text-muted">{r.note}</span> : null}
          {r.tag ? <Tag tone={r.tone}>{r.tag}</Tag> : null}
        </li>
      ))}
    </ul>
  );
}

/** The re-scan week: a scan every other day, `lit` of them done; `planned` rings the day of the next clean. */
function Week({ lit, planned = false }: { lit: number; planned?: boolean }) {
  return (
    <span className="grid grid-cols-7 gap-1 text-center">
      {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => {
        const scan = i % 2 === 0;
        const on = scan && lit > i / 2;
        const dirty = i === 4;
        const clean = planned && i === 3;
        return (
          <span key={i} className="flex flex-col items-center gap-1.5">
            <span className="text-[0.6875rem] leading-none text-muted">{d}</span>
            <span
              className={`flex size-6 items-center justify-center rounded-pill border transition-[background-color,border-color] duration-300 ease-instrument motion-reduce:transition-none ${clean ? "border-accent bg-accent text-white" : on ? (dirty ? "border-debris bg-fit-partly-soft" : "border-accent bg-tint") : "border-line"}`}
            >
              {clean ? (
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m4 8.5 2.5 2.5L12 5.5" />
                </svg>
              ) : scan ? (
                <span className={`size-1.5 rounded-pill ${on ? (dirty ? "bg-debris" : "bg-accent") : "bg-line"}`} />
              ) : null}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** A scene: its timing (SceneSpec), its heading, and its body at `n` rows arrived and its press. */
type Scene = SceneSpec & { title: string; sub: string; body: (n: number, phase: PressPhase, pointer: boolean) => ReactNode };

// The three scenes' lengths: about 10s a loop with the blanks. The press scene's pointer sets off once its
// rows are in and reaches the button about 1.4s in.
const S1 = { ms: 3200, press: 800 } as const;
const S2 = { ms: 3050 } as const;
const S3 = { ms: 3000 } as const;

const foot = (node: ReactNode) => <span className="mt-auto block pt-2">{node}</span>;

const roof = zones.find((z) => z.id === "roof")!;
const surfaces = [...zones.filter((z) => z.id !== "east"), solarZones[0]];
const strongest = Math.max(...surfaces.map((z) => parseInt(z.pressure, 10)));

const STORIES: Record<CardPanelId, { label: string; scenes: Scene[] }> = {
  shield: {
    label: "A clean started from the dock and washed floor by floor down the north facade, with nobody at height.",
    scenes: [
      {
        ...S1,
        items: 2,
        title: "Ready to clean",
        sub: "North facade · from the dock",
        body: (n, phase, pointer) => (
          <>
            <Lines n={n} items={[{ text: "Drone on its tether" }, { text: "Water fed from the dock" }]} />
            {foot(<NextStep lead="Wash the north facade" then="Top floor first" action="Start" done="Started" phase={phase} pointer={pointer} />)}
          </>
        ),
      },
      {
        ...S2,
        items: 3,
        title: "Clean in progress",
        sub: "North facade · two passes a floor",
        body: (n) => (
          <>
            <Lines n={n} items={[{ text: "Level 12", note: "Washed" }, { text: "Level 11", note: "Washed" }, { text: "Level 10", note: "Washing", waiting: true }]} />
            {foot(<Bar to={[6, 12, 20, 28][n]} />)}
          </>
        ),
      },
      {
        ...S3,
        items: 3,
        title: "Nobody at height",
        sub: "This clean",
        body: (n) => <Lines n={n} tick={false} fill items={[{ text: "People at height", tag: "None" }, { text: "Ropes or lifts", tag: "Not needed" }, { text: "Water and power", tag: "From the dock" }]} />,
      },
    ],
  },
  repeat: {
    label: "A re-scan run on its two-day schedule, the debris it found, and the next clean planned for Thursday.",
    scenes: [
      {
        ...S1,
        items: 5,
        first: 150,
        gap: 150,
        title: "Re-scan schedule",
        sub: "Every two days",
        body: (n, phase, pointer) => (
          <>
            <Week lit={n} />
            <span className="mt-2 block">
              <Lines n={n - 4} tick={false} items={[{ text: "Last scan", note: `${project.scanAge} ago` }]} />
            </span>
            {foot(<NextStep lead="Run today's re-scan" then="Comparing scans" action="Re-scan" done="Scanned" phase={phase} pointer={pointer} />)}
          </>
        ),
      },
      {
        ...S2,
        items: 3,
        title: "Re-scan result",
        sub: "Compared with the last clean",
        body: (n) => <Lines n={n} fill items={[{ text: `Debris on ${project.debrisZones} areas`, tone: "debris" }, { text: "Added to the next clean" }, { text: "Other areas", note: "Clear" }]} />,
      },
      {
        ...S3,
        items: 2,
        title: "This week",
        sub: "Cleans when the scan says so",
        body: (n) => (
          <>
            <Week lit={4} planned={n >= 1} />
            <span className="mt-auto block pt-2">
              <Lines n={n - 1} tick={false} items={[{ text: `Next clean · ${project.nextClean}`, tag: "Planned" }]} />
            </span>
          </>
        ),
      },
    ],
  },
  sliders: {
    label: "Pressure presets applied to each surface of the demo building, gentlest on solar glass.",
    scenes: [
      {
        ...S1,
        items: 3,
        title: "Wash plan",
        sub: "Surfaces on the demo building",
        body: (n, phase, pointer) => (
          <>
            <Lines n={n} tick={false} items={surfaces.slice(1).map((z) => ({ text: z.surface, tag: "No preset", tone: "muted" as const }))} />
            {foot(<NextStep lead="Pressure by surface" then="Every zone set" action="Apply" done="Applied" phase={phase} pointer={pointer} />)}
          </>
        ),
      },
      {
        ...S2,
        items: 4,
        title: "Pressure by surface",
        sub: "Presets in the software",
        body: (n) => (
          <ul className="flex flex-1 flex-col justify-between">
            {surfaces.map((z, i) => (
              <li key={z.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 text-caption leading-tight">
                <span className="truncate">{z.surface}</span>
                <span className={`text-muted transition-opacity duration-300 motion-reduce:transition-none ${n > i ? "opacity-100" : "opacity-0"}`}>{z.pressure}</span>
                <span className="col-span-2 mt-1">
                  <Bar to={n > i ? (parseInt(z.pressure, 10) / strongest) * 100 : 0} />
                </span>
              </li>
            ))}
          </ul>
        ),
      },
      {
        ...S3,
        items: 3,
        title: roof.name,
        sub: `Zone ${roof.order} of ${zones.length}`,
        body: (n) => <Lines n={n} tick={false} fill items={[{ text: "Surface", note: roof.surface }, { text: "Preset", note: roof.preset }, { text: "Pressure", tag: roof.pressure }]} />,
      },
    ],
  },
  phone: {
    label: "The home system app: three areas chosen, a clean started from the phone, and every area washed.",
    scenes: [
      {
        ...S1,
        items: 3,
        gap: 200,
        title: "Choose what to clean",
        sub: "Home system app",
        body: (n, phase, pointer) => (
          <>
            <ul className="flex flex-col gap-1">
              {["Driveway", "Solar panels", "Windows"].map((a, i) => {
                const on = n > i;
                return (
                  <li key={a} className={`flex items-center gap-2.5 rounded-[0.5rem] border px-2.5 py-1 text-caption transition-[border-color,background-color] duration-300 motion-reduce:transition-none ${on ? "border-accent/40 bg-tint" : "border-line"}`}>
                    <span className={`flex size-4 items-center justify-center rounded-hard border transition-[background-color,border-color] duration-300 motion-reduce:transition-none ${on ? "border-accent bg-accent text-white" : "border-border-strong"}`}>
                      {on ? (
                        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m4 8.5 2.5 2.5L12 5.5" />
                        </svg>
                      ) : null}
                    </span>
                    {a}
                  </li>
                );
              })}
            </ul>
            {foot(<NextStep lead="Start the clean" then="Leaving the dock" action="Start" done="Started" phase={phase} pointer={pointer} />)}
          </>
        ),
      },
      {
        ...S2,
        items: 3,
        title: "Cleaning now",
        sub: "Home system app",
        body: (n) => (
          <>
            <Lines n={n} tick={false} items={[{ text: "Driveway", tag: "Washing" }, { text: "Solar panels", tag: "Next", tone: "muted" }, { text: "Windows", tag: "Queued", tone: "muted" }]} />
            {foot(<Bar to={[4, 10, 18, 26][n]} />)}
          </>
        ),
      },
      {
        ...S3,
        items: 3,
        title: "Clean complete",
        sub: "Home system app",
        body: (n) => <Lines n={n} fill items={[{ text: "Driveway", note: "Washed" }, { text: "Solar panels", note: "Washed" }, { text: "Drone", note: "Back on its dock" }]} />,
      },
    ],
  },
  record: {
    label: "A day's clean saved to the record: the zones washed, the debris queued and the next clean due.",
    scenes: [
      {
        ...S1,
        items: 3,
        title: "Clean history",
        sub: "Desktop software",
        body: (n, phase, pointer) => (
          <>
            <Lines n={n} items={zones.slice(0, 3).map((z) => ({ text: z.name, note: "Washed" }))} />
            {foot(<NextStep lead="Save today's clean" then="Added to the record" action="Save" done="Saved" phase={phase} pointer={pointer} />)}
          </>
        ),
      },
      {
        ...S2,
        items: 3,
        title: "Clean report",
        sub: project.name,
        body: (n) => <Lines n={n} fill items={[{ text: `Washed: ${zones.length} zones` }, { text: `Debris on ${project.debrisZones} areas, queued`, tone: "debris" }, { text: "Next clean", note: project.nextClean }]} />,
      },
      {
        ...S3,
        items: 3,
        title: "On record",
        sub: "Desktop software",
        body: (n) => <Lines n={n} tick={false} fill items={[{ text: "Today's clean", tag: "Saved" }, { text: "Re-scan", note: "Every two days" }, { text: `Next clean · ${project.nextClean}`, tag: "Planned" }]} />,
      },
    ],
  },
};

/**
 * The panel: the card shell's width and padding (DemoPanels' shellSizes.card) with no fixed height. Every
 * scene is stacked in one grid cell, so the panel is as tall as its card's tallest scene, and a shorter
 * scene's last block reaches its foot (`fill`, or a foot pinned with mt-auto), never leaving an empty strip.
 */
const STORY_SHELL = "w-full max-w-[17.5rem] p-4 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.45)]";

/** The wait before the first pass, while the row's panel is still fading in. */
const LEAD_MS = 500;

/**
 * A reason card's story, playing while `active` (its card is open), on screen and the tab visible, and
 * from its start again whenever its card opens.
 */
export function CardStory({ id, active }: { id: CardPanelId; active: boolean }) {
  const { label, scenes } = STORIES[id];
  const reduce = !!usePrefersReducedMotion();
  const visible = usePageVisible();
  const [ref, onScreen] = useOnScreen<HTMLDivElement>();
  const st = useMemo(() => story(scenes, { loop: true }), [scenes]);
  // Each opening starts the story again (a new epoch); a card closing keeps its panel where it got to
  // while it fades out, so it never jumps back to its start in view.
  const [opened, setOpened] = useState({ active, epoch: 0 });
  if (opened.active !== active) setOpened({ active, epoch: active ? opened.epoch + 1 : opened.epoch });
  const now = useSceneClock(st.cues, { run: active && onScreen && visible && !reduce, reset: false, loop: st.loop, lead: LEAD_MS, epoch: opened.epoch });
  return (
    <div ref={ref} data-ui="" data-demo="" role="img" aria-label={`${label} Demo data.`} className={`relative grid overflow-hidden rounded-card bg-white text-ink forced-colors:outline forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-[CanvasText] ${STORY_SHELL}`}>
      <span className="absolute right-4 top-4 rounded-hard border border-line px-1.5 py-0.5 text-[0.6875rem] leading-none text-muted">Demo data</span>
      {scenes.map((s, i) => {
        const v = sceneAt(st, now, i, reduce);
        return (
          <div key={s.title} className={`flex min-h-0 flex-col [grid-area:1/1] transition-opacity duration-200 ease-instrument motion-reduce:transition-none ${v.shown ? "opacity-100" : "opacity-0"}`}>
            {/* The title clears the Demo data tag; the line under it runs the full width. */}
            <span className="block min-w-0">
              <span className="block truncate pr-[4.75rem] text-small font-semibold leading-tight tracking-[-0.02em]">{s.title}</span>
              <span className="mt-0.5 block truncate text-caption leading-tight text-muted">{s.sub}</span>
            </span>
            <div className="mt-4 flex min-h-0 flex-1 flex-col">{s.body(v.n, v.phase, !reduce)}</div>
          </div>
        );
      })}
    </div>
  );
}
