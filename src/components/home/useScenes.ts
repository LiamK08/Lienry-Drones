"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

// The clock behind the home page's short coded stories (the reason cards' loops and the step stage's
// two scenes). It moves only from cue to cue, so a panel renders a handful of times a scene, never per
// frame; the motion between cues is CSS transitions.

const onVisibility = (cb: () => void) => {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
};

/** Whether the tab is visible: false on the server, so hydration never starts a story early. */
export function usePageVisible() {
  return useSyncExternalStore(onVisibility, () => document.visibilityState === "visible", () => false);
}

/**
 * The time (ms) of the last cue a story has reached. `cues` are times within one pass, sorted; with
 * `loop` the story runs again from 0 after that many ms, without it the clock stops at its last cue.
 * Time moves only while `run` is true, and a hold carries on from where it stopped; `reset` takes the
 * story back to the start, and so does a new `epoch` (a step picked again). `lead` is a wait before the
 * first pass only (a panel still fading in).
 */
export function useSceneClock(cues: readonly number[], { run, reset, loop, lead = 0, epoch = 0 }: { run: boolean; reset: boolean; loop?: number; lead?: number; epoch?: number }) {
  const [now, setNow] = useState(0);
  // Time run since the start, kept across holds.
  const spent = useRef(0);
  const [seen, setSeen] = useState({ reset, epoch });
  if (seen.reset !== reset || seen.epoch !== epoch) {
    setSeen({ reset, epoch });
    if (reset || seen.epoch !== epoch) setNow(0);
  }
  // (Before the timer below in the same commit, so a new start reads no time spent.)
  useEffect(() => {
    spent.current = 0;
  }, [reset, epoch]);

  useEffect(() => {
    if (!run || reset || !cues.length) return;
    const origin = performance.now() - spent.current;
    // A run time as a time in the pass (negative during the lead), and the run time of the next cue.
    const inPass = (e: number) => (e < lead ? e - lead : loop ? (e - lead) % loop : e - lead);
    const nextCue = (e: number) => {
      const p = inPass(e);
      const base = e - p;
      const c = cues.find((x) => x > p);
      if (c !== undefined) return base + c;
      return loop ? base + loop + cues[0] : null;
    };
    const lastCue = (e: number) => {
      const p = inPass(e);
      let at = 0;
      for (const c of cues) if (c <= p) at = c;
      return at;
    };
    let timer = 0;
    const schedule = () => {
      const e = performance.now() - origin;
      const next = nextCue(e);
      if (next === null) return;
      timer = window.setTimeout(() => {
        setNow(lastCue(performance.now() - origin));
        schedule();
      }, Math.max(0, next - e));
    };
    schedule();
    return () => {
      window.clearTimeout(timer);
      spent.current = performance.now() - origin;
    };
  }, [run, reset, loop, lead, cues, epoch]);

  return reset ? 0 : now;
}

/** Where a press has got to (see NextStep): before the pointer moves, gliding in, the press, then done. */
export type PressPhase = "off" | "go" | "press" | "done";
/** The pointer's glide to the button, and the press that follows it. */
export const GLIDE_MS = 600;
export const PRESS_MS = 100;
/** The blank between two scenes. */
export const BLANK_MS = 250;

/**
 * One scene of a story: how long it shows; its rows or tags, the first `first` ms in and then one every
 * `gap` ms; and, with `press`, the time the pointer sets off for the Next step button.
 */
export type SceneSpec = { ms: number; items?: number; first?: number; gap?: number; press?: number };
export type Story = { specs: readonly SceneSpec[]; starts: number[]; cues: number[]; loop?: number };

/**
 * A story's timeline: its scenes back to back with a blank between them. Looping, a blank also follows
 * the last scene before the first comes round again; played once, the last scene stays.
 */
export function story(specs: readonly SceneSpec[], { loop = false }: { loop?: boolean } = {}): Story {
  const starts: number[] = [];
  const cues = new Set<number>();
  let at = 0;
  specs.forEach((s, i) => {
    starts.push(at);
    cues.add(at);
    for (let k = 0; k < (s.items ?? 0); k++) cues.add(at + (s.first ?? 250) + k * (s.gap ?? 225));
    if (s.press !== undefined) [0, GLIDE_MS, GLIDE_MS + PRESS_MS].forEach((d) => cues.add(at + s.press! + d));
    if (loop || i < specs.length - 1) cues.add(at + s.ms);
    at += s.ms + BLANK_MS;
  });
  return { specs, starts, cues: [...cues].sort((a, b) => a - b), loop: loop ? at : undefined };
}

/** What scene `i` of a story shows at time `now`: whether it is the one on screen, its rows so far and its press. */
export function sceneAt(st: Story, now: number, i: number, finished = false): { shown: boolean; n: number; phase: PressPhase } {
  const last = st.specs.length - 1;
  const spec = st.specs[i];
  const end = { n: spec.items ?? 0, phase: (spec.press !== undefined ? "done" : "off") as PressPhase };
  if (finished) return { shown: i === last, ...end };
  let at = 0;
  st.starts.forEach((s, k) => {
    if (s <= now) at = k;
  });
  if (i < at) return { shown: false, ...end };
  if (i > at) return { shown: false, n: 0, phase: "off" };
  const t = now - st.starts[i];
  if (t >= spec.ms && (st.loop || i < last)) return { shown: false, ...end };
  let n = 0;
  for (let k = 0; k < (spec.items ?? 0); k++) if (t >= (spec.first ?? 250) + k * (spec.gap ?? 225)) n = k + 1;
  const p = spec.press;
  const phase: PressPhase = p === undefined || t < p ? "off" : t < p + GLIDE_MS ? "go" : t < p + GLIDE_MS + PRESS_MS ? "press" : "done";
  return { shown: true, n, phase };
}
