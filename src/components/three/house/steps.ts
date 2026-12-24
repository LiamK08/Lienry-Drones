const within = (v: number) => Math.min(1, Math.max(0, v));

/** The six steps on one clock, in seconds (`still`: the moment scripts/software-stills.mjs takes too). The scan gets the most of it. */
export const STEPS = [
  { id: "find", name: "Find", from: 0, still: 2.8, says: "We type the address and the map goes to the house." },
  { id: "outline", name: "Outline", from: 2.9, still: 5.35, says: "The border goes round the block, with every side measured." },
  { id: "detect", name: "Detect", from: 5.6, still: 8.35, says: "The houses, pools and trees are picked out and named." },
  { id: "scan", name: "Scan", from: 8.6, still: 17.1, says: "The drone flies two laps and builds the house in 3D." },
  { id: "clean", name: "Clean", from: 17.4, still: 21.95, says: "The map shows where the dirt is, and the drone washes it strip by strip." },
  { id: "report", name: "Report", from: 24.5, still: 28.2, says: "You get the pack: before and after, the debris map and a timelapse." },
] as const;
export type StepId = (typeof STEPS)[number]["id"];
export const FROM = Object.fromEntries(STEPS.map((s) => [s.id, s.from])) as Record<StepId, number>;
/** The end of the story, where it goes back to its start. */
export const END = 29.4;
/** The pack leaves just before it. */
export const LEAVE: [number, number] = [END - 0.92, END - 0.4];
/** The view goes dark for a moment on either side of the end. */
export const DIP = 0.32;

export const stepAt = (t: number) => STEPS.findLastIndex((s) => t >= s.from);
/** How much of a step has played. */
export const playedOf = (i: number, t: number) => within((t - STEPS[i].from) / ((STEPS[i + 1]?.from ?? END) - STEPS[i].from));

/* ---- Find ---- */

export const ADDRESS = "Example property, Sydney";
const TYPED: [number, number] = [0.15, 0.95];
export const FOUND = 1.05;
export const typedAt = (t: number) => Math.round(within((t - TYPED[0]) / (TYPED[1] - TYPED[0])) * ADDRESS.length);
