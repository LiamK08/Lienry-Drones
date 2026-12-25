const within = (v: number) => Math.min(1, Math.max(0, v));

/** The six steps, in order. */
export const STEPS = [
  { id: "find", name: "Find" },
  { id: "outline", name: "Outline" },
  { id: "detect", name: "Detect" },
  { id: "scan", name: "Scan" },
  { id: "clean", name: "Clean" },
  { id: "report", name: "Report" },
] as const;
export type StepId = (typeof STEPS)[number]["id"];

/** When each step starts, in seconds, the same over every building up to the clean. The scan gets the most of it. */
export const FROM = { find: 0, outline: 2.9, detect: 5.6, scan: 8.6, clean: 17.4 } as const;

/** One story's clock, in seconds. */
export type Clock = {
  /** When each step starts, and the moment of its still. */
  from: readonly number[];
  still: readonly number[];
  report: number;
  /** The end of the story, where it goes back to its start; the pack leaves just before it. */
  end: number;
  leave: readonly [number, number];
};
/** A bigger building takes longer to clean. `clean`: how long that step plays; `still`: the moment of it that stands as its still; `read`: how long the report stands. */
export function clockOf({ clean = 7.1, still = 4.55, read = 4.9 } = {}): Clock {
  const report = FROM.clean + clean;
  const end = report + read;
  return { from: [...Object.values(FROM), report], still: [2.8, 5.35, 8.35, 17.1, FROM.clean + still, report + 3.7], report, end, leave: [end - 0.92, end - 0.4] };
}
/** The view goes dark for a moment on either side of the end. */
export const DIP = 0.32;

export const stepAt = ({ from }: Clock, t: number) => from.findLastIndex((at) => t >= at);
/** How much of a step has played. */
export const playedOf = ({ from, end }: Clock, i: number, t: number) => within((t - from[i]) / ((from[i + 1] ?? end) - from[i]));

/* ---- Find ---- */

const TYPED: [number, number] = [0.15, 0.95];
export const FOUND = 1.05;
/** How much of a name of this many letters is typed. */
export const typedAt = (t: number, letters: number) => Math.round(within((t - TYPED[0]) / (TYPED[1] - TYPED[0])) * letters);
