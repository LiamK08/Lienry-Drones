"use client";

import { useEffect, useId, useRef, useState, type Ref } from "react";
import { requestPanel } from "@/content/homes";
import { RequestMap, SentView } from "@/components/request/RequestMap";
import { Button } from "@/components/ui/Button";
import { DemoTag } from "@/components/ui/DemoTag";
import styles from "./RequestPanel.module.css";

export type AreaId = (typeof requestPanel.areas)[number]["id"];
export type CleanPhase = "choose" | "running" | "done";
/** Where a running clean is: the request on its way to Sydney, our trailer arriving, then the washing. */
export type CleanStep = "sending" | "arriving" | "washing";

/** The demo's state and its actions, shared by the panel and the picture beside it. */
export type CleanDemo = {
  /** The areas the visitor ticked, in row order. */
  chosen: readonly AreaId[];
  phase: CleanPhase;
  /** Running: its step. */
  step: CleanStep;
  /** Whether the visitor has pressed anything yet. */
  touched: boolean;
  /** Running: the index in `chosen` of the area being washed (the ones before it are complete). */
  active: number;
  /** Running: the active area's progress, 0 to 100. */
  progress: number;
  /** The last thing the live region said (empty until the visitor acts). */
  message: string;
  toggle: (id: AreaId) => void;
  /** Sends the request for the chosen areas (also "Ask again"). Does nothing while running or with none chosen. */
  start: () => void;
  /** Back to choosing, the ticks kept. */
  chooseAgain: () => void;
};

/** Each area's wash in the demo, one after another. Illustrative pacing, not a cleaning time. */
const AREA_MS = 2600;
/** Before the first area: the request crosses to Sydney, then we arrive with the trailer and the drone lifts off. */
const SEND_MS = 1000;
const ARRIVE_MS = 1300;
/** A gentle ease in and out (sine), so each bar starts and settles softly. */
const ease = (t: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;

const ORDER: readonly AreaId[] = requestPanel.areas.map((a) => a.id);
const AREA = Object.fromEntries(requestPanel.areas.map((a) => [a.id, a])) as Record<AreaId, (typeof requestPanel.areas)[number]>;

/** "the driveway", "the driveway and the windows", "the driveway, the solar panels and the windows". */
function areaList(ids: readonly AreaId[]): string {
  const words = ids.map((id) => AREA[id].phrase);
  return words.length < 2 ? (words[0] ?? "") : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}
const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
const chosenLine = (ids: readonly AreaId[]) => (ids.length ? fill(requestPanel.line.chosen, { areas: areaList(ids) }) : requestPanel.line.none);
const doneLine = (ids: readonly AreaId[]) => fill(requestPanel.line.done, { areas: areaList(ids) });
/** What the live region says at the end: the clean, and what has arrived. */
const doneMessage = (ids: readonly AreaId[]) => `${doneLine(ids)} ${requestPanel.sent.title}.`;
const REST = { step: "sending" as CleanStep, active: 0, progress: 0 };
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The demo request. All three areas are chosen at first, the story's own clean, so one press plays it; the
 * visitor can untick any. The request is sent, we arrive with the trailer, and the drone washes the chosen areas one after another, each
 * over AREA_MS on a gentle ease, driven by requestAnimationFrame from the start time (a hidden tab
 * catches up when it returns). Under reduced motion it jumps straight to complete. The live message
 * names the chosen areas, the request, each area as it completes and the end.
 */
export function useCleanDemo(): CleanDemo {
  const [chosen, setChosen] = useState<readonly AreaId[]>(ORDER);
  const [touched, setTouched] = useState(false);
  const [phase, setPhase] = useState<CleanPhase>("choose");
  const [run, setRun] = useState<{ step: CleanStep; active: number; progress: number }>(REST);
  const [message, setMessage] = useState("");
  // What the visitor's own presses say: cleared, then set on the next frame, so the live region speaks
  // even when the words repeat (Ask again under reduced motion ends exactly where it started).
  const sayFrame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(sayFrame.current), []);
  const say = (text: string) => {
    cancelAnimationFrame(sayFrame.current);
    setMessage("");
    sayFrame.current = requestAnimationFrame(() => setMessage(text));
  };

  useEffect(() => {
    if (phase !== "running") return;
    const n = chosen.length;
    let frame = 0;
    let t0 = -1;
    let shown = REST;
    const tick = (now: number) => {
      if (t0 < 0) t0 = now;
      const since = now - t0;
      const step: CleanStep = since < SEND_MS ? "sending" : since < SEND_MS + ARRIVE_MS ? "arriving" : "washing";
      const elapsed = Math.max(0, since - SEND_MS - ARRIVE_MS);
      const active = Math.min(n, Math.floor(elapsed / AREA_MS));
      if (active > shown.active) {
        const finished = fill(requestPanel.live.areaDone, { area: AREA[chosen[active - 1]].name });
        if (active === n) {
          setRun({ step, active: n, progress: 100 });
          setPhase("done");
          setMessage(`${finished} ${doneMessage(chosen)}`);
          return;
        }
        setMessage(finished);
      }
      const progress = Math.floor(ease((elapsed - active * AREA_MS) / AREA_MS) * 100);
      if (step !== shown.step || active !== shown.active || progress !== shown.progress) {
        shown = { step, active, progress };
        setRun(shown);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, chosen]);

  const toggle = (id: AreaId) => {
    if (phase === "running") return;
    setTouched(true);
    const next = ORDER.filter((a) => (a === id) !== chosen.includes(a));
    setChosen(next);
    setPhase("choose");
    setRun(REST);
    say(chosenLine(next));
  };

  const start = () => {
    if (phase === "running" || !chosen.length) return;
    setTouched(true);
    const started = fill(requestPanel.live.started, { areas: areaList(chosen) });
    if (reducedMotion()) {
      setRun({ step: "washing", active: chosen.length, progress: 100 });
      setPhase("done");
      say(`${started} ${doneMessage(chosen)}`);
      return;
    }
    setRun(REST);
    setPhase("running");
    say(started);
  };

  const chooseAgain = () => {
    setPhase("choose");
    setRun(REST);
    say(chosenLine(chosen));
  };

  return { chosen, phase, touched, ...run, message, toggle, start, chooseAgain };
}

/** The line above the button: the hint, the choice, where the clean is, or the summary. */
function statusLine(demo: CleanDemo): string {
  if (demo.phase === "done") return doneLine(demo.chosen);
  if (demo.phase === "running" && demo.step !== "washing") return requestPanel.line[demo.step];
  if (demo.phase === "running") {
    const id = demo.chosen[demo.active] ?? demo.chosen[demo.chosen.length - 1];
    return fill(requestPanel.line.running, { area: AREA[id].phrase, i: Math.min(demo.active + 1, demo.chosen.length), n: demo.chosen.length });
  }
  return chosenLine(demo.chosen);
}

type RowState = { kind: "none" } | { kind: "skipped" } | { kind: "progress"; value: number } | { kind: "complete" };

function rowState(demo: CleanDemo, id: AreaId): RowState {
  if (demo.phase === "choose") return { kind: "none" };
  const i = demo.chosen.indexOf(id);
  if (i < 0) return { kind: "skipped" };
  if (demo.phase === "done" || i < demo.active) return { kind: "complete" };
  return { kind: "progress", value: i === demo.active ? demo.progress : 0 };
}

const tickPath = "M3.5 8.5 6.5 11.5 12.5 4.5";

/** What a row says on its right: nothing while choosing, then its progress, "Washed" or "Not in this clean". */
function RowStatus({ state, id }: { state: RowState; id: string }) {
  if (state.kind === "none") return null;
  if (state.kind === "skipped") {
    return (
      <span id={id} className="ml-auto shrink-0 text-caption text-muted">
        {requestPanel.rowState.skipped}
      </span>
    );
  }
  if (state.kind === "complete") {
    return (
      <span id={id} className="ml-auto flex shrink-0 items-center gap-1 text-caption font-medium text-accent">
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d={tickPath} />
        </svg>
        {requestPanel.rowState.complete}
      </span>
    );
  }
  return (
    <span className="ml-auto flex shrink-0 items-center gap-2">
      <span aria-hidden="true" className="h-1 w-12 overflow-hidden rounded-pill bg-hairline">
        <span className="block h-full rounded-pill bg-accent" style={{ width: `${state.value}%` }} />
      </span>
      <span id={id} className="w-[2.125rem] text-right text-caption tabular-nums text-ink">
        {state.value}%
      </span>
    </span>
  );
}

/**
 * One area: a native checkbox drawn as the panel's 16px tick, inside a 44px label row (the whole row
 * is the target and carries the focus ring). Its name is the checkbox's name; its state on the right
 * is the description, so the name never changes as the clean runs.
 */
function Row({ area, demo, uid, inputRef }: { area: (typeof requestPanel.areas)[number]; demo: CleanDemo; uid: string; inputRef?: Ref<HTMLInputElement> }) {
  const state = rowState(demo, area.id);
  const on = demo.chosen.includes(area.id);
  const nameId = `${uid}-${area.id}-name`;
  const stateId = `${uid}-${area.id}-state`;
  const dim = state.kind === "skipped";
  return (
    <li className="border-b border-hairline">
      <label className="-mx-2 flex h-11 items-center lg:h-12 gap-3 rounded-hard px-2 transition-[background-color,border-color,color] duration-200 ease-instrument has-[input:enabled]:cursor-pointer has-[input:enabled]:hover:bg-ink/[0.04] has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-2 has-[input:focus-visible]:outline-focus motion-reduce:transition-none">
        <span className="relative flex size-4 shrink-0">
          <input
            ref={inputRef}
            type="checkbox"
            checked={on}
            onChange={() => demo.toggle(area.id)}
            aria-labelledby={nameId}
            aria-describedby={state.kind === "none" ? undefined : stateId}
            className="peer size-4 appearance-none rounded-hard border border-border-strong bg-white transition-[background-color,border-color,color] duration-200 ease-instrument checked:border-ink checked:bg-ink focus-visible:outline-none enabled:cursor-pointer disabled:border-hairline disabled:checked:border-ink motion-reduce:transition-none"
          />
          <svg aria-hidden="true" viewBox="0 0 16 16" className="pointer-events-none absolute inset-0.5 size-3 text-white opacity-0 peer-checked:opacity-100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d={tickPath} />
          </svg>
        </span>
        <span id={nameId} className={`text-small ${dim ? "text-muted" : ""} ${state.kind === "progress" && state.value > 0 ? "font-medium" : ""}`}>
          {area.name}
        </span>
        <RowStatus state={state} id={stateId} />
      </label>
    </li>
  );
}

/** Our visit's own line under the areas: not booked, arrived, washing, and packed up. */
function VisitRow({ demo }: { demo: CleanDemo }) {
  const { visit } = requestPanel;
  const here = demo.phase === "done" || (demo.phase === "running" && demo.step !== "sending");
  const text = demo.phase === "done" ? visit.done : !here ? visit.resting : demo.step === "arriving" ? visit.arriving : visit.washing;
  return (
    <p className="flex h-11 items-center justify-between lg:h-12 text-small text-muted">
      {visit.name}
      <span className={`flex items-center gap-1.5 text-caption font-medium ${here ? "text-accent" : "text-ink"}`}>
        <span aria-hidden="true" className={`size-1.5 rounded-pill ${here ? "bg-accent" : "bg-border-strong"}`} />
        {text}
      </span>
    </p>
  );
}

/**
 * The illustrative clean request: what a phone's screen holds (its frame is the page's: a drawn phone from 1024, a
 * white card below). The visitor sends it, or unticks an area first (native checkboxes); with none
 * chosen the button is aria-disabled, described by the hint above it. While it runs the checkboxes are locked (the
 * fieldset is disabled) and each chosen area shows its bar and percentage; the others say "Not in this
 * clean". At the end every chosen area says "Washed", we have packed up, the map gives way to the photos and the
 * video (from 768, where there is a map), and the visitor can ask again or choose again (which returns focus to the
 * first area). Every height is fixed (44px rows, a
 * two-line status line, a 44px action row), so the panel never changes size between states. A polite live
 * region, empty on the first render, announces each step.
 *
 * `nudge` rings the button once, to say it can be pressed.
 */
export function RequestPanel({ demo, nudge = false, className = "" }: { demo: CleanDemo; nudge?: boolean; className?: string }) {
  const uid = useId();
  const firstBox = useRef<HTMLInputElement>(null);
  const lineId = `${uid}-line`;
  const running = demo.phase === "running";
  const unavailable = running || (demo.phase === "choose" && demo.chosen.length === 0);
  const label = running ? requestPanel.buttons.running : demo.phase === "done" ? requestPanel.buttons.again : requestPanel.buttons.start;

  const chooseAgain = () => {
    demo.chooseAgain();
    // The areas are enabled in the done state, so focus can move before the button goes.
    firstBox.current?.focus();
  };

  return (
    <div role="group" aria-label="Illustrative clean request, demo data" data-ui="" data-demo="" className={`on-light relative flex flex-col bg-white text-ink ${className}`}>
      <div className="flex items-center justify-between gap-4">
        <span className="text-lead font-medium tracking-tight">{requestPanel.property}</span>
        <DemoTag />
      </div>
      <div className="relative mt-3 max-md:hidden">
        <RequestMap demo={demo} />
        {demo.phase === "done" ? <SentView areas={demo.chosen} /> : null}
      </div>
      <fieldset disabled={running} className="mt-3 min-w-0">
        <legend className="text-caption text-muted">{requestPanel.prompt}</legend>
        <ul className="mt-2 border-t border-hairline">
          {requestPanel.areas.map((area, i) => (
            <Row key={area.id} area={area} demo={demo} uid={uid} inputRef={i === 0 ? firstBox : undefined} />
          ))}
        </ul>
      </fieldset>
      <VisitRow demo={demo} />
      <p id={lineId} className="mt-auto flex min-h-[2lh] items-center text-caption text-muted">
        {statusLine(demo)}
      </p>
      <div className="mt-2 flex min-h-11 items-center gap-3">
        <span className={`relative flex min-w-0 flex-1 ${nudge ? styles.nudge : ""}`}>
          <Button
            onClick={() => {
              if (!unavailable) demo.start();
            }}
            aria-disabled={unavailable || undefined}
            aria-describedby={lineId}
            className="min-w-0 flex-1"
          >
            {label}
          </Button>
        </span>
        {demo.phase === "done" ? (
          <Button variant="tertiary" onClick={chooseAgain} className="shrink-0">
            {requestPanel.buttons.choose}
          </Button>
        ) : null}
      </div>
      <p className="mt-3 text-center text-caption text-muted">{requestPanel.note}</p>
      <p role="status" aria-live="polite" className="sr-only">
        {demo.message}
      </p>
    </div>
  );
}
