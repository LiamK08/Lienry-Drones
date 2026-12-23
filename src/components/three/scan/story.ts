import { BAYS_E, BAYS_N, BLOBS, CELLS, CELL_COUNT, FLOORS, FLOOR_H, GLASS_H, H, LANTERN, SLAB_H } from "../software/dims";
import { washTime } from "./world";

// The scan story's timing and its numbers, with no three.js: the scene draws from these and the page reads
// them out beside it, so the two agree, and the page can still tell the story while the scene loads or
// where it cannot run. `s` counts the steps: 0 to 1 is the scan, 1 to 2 the plan, 2 to 3 the clean, 3 to 4
// the check and 4 to 5 the report; below 0 the building is still unscanned dust.

/** The first scan is done this far into its step. */
export const SCAN_ENDS = 0.9;
/** When each zone of the plan lights: north, east, roof glazing, shopfront. */
export const ZONES_FROM = [1.3, 1.42, 1.54, 1.66] as const;
/** The still drawn under reduced motion: every panel mapped and washed, the re-scan's three areas shaded. */
export const FINISHED = 3.72;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** The first scan's own beat, a little past 1 so its last points arrive. */
export const scanBeat = (s: number) => clamp(s / SCAN_ENDS) * 1.02;
/** The height the first scan has fallen to, t from 0 to 1. */
export const scanY = (t: number) => clamp(1 - (t * 1.02 - 0.02) / 0.86) * (H + 3);
/** The clean's own beat inside its step (world.ts washTime counts it 0 to 1). */
export const cleanTime = (s: number) => clamp((s - 2.04) / 0.9);
/** The re-scan's own beat, and the height it has risen to. */
export const rescanBeat = (s: number) => clamp((s - 3.06) / 0.62);
export const rescanY = (s: number) => rescanBeat(s) * (H + 6) - 1;

/** Each planned panel, in the software's order (CELLS): the height of its middle, and when its upper and lower passes are done right across. */
const PLAN = CELLS.map((c) => {
  if (c.face === "R") {
    const t = washTime("R", FLOORS, ((c.bay % LANTERN.cols) + 0.5) / LANTERN.cols, 0);
    return { y: H + LANTERN.h, upper: t, lower: t };
  }
  const bays = c.face === "N" ? BAYS_N : BAYS_E;
  const across = (pass: 0 | 1) => Math.max(washTime(c.face, c.floor, c.bay / bays, pass), washTime(c.face, c.floor, (c.bay + 1) / bays, pass));
  return { y: c.floor * FLOOR_H + SLAB_H + GLASS_H / 2, upper: across(0), lower: across(1) };
});

export type StoryNumbers = { mapped: number; zones: number; washed: number; shaded: number };

/** What the scan has mapped, the plan zoned, the clean washed and the re-scan shaded so far. */
export function storyNumbers(s: number): StoryNumbers {
  const line = scanY(clamp(s / SCAN_ENDS));
  const clean = cleanTime(s);
  let mapped = 0;
  let washed = 0;
  for (const p of PLAN) {
    if (s >= SCAN_ENDS || (s > 0 && p.y > line)) mapped++;
    if (clean > 0 && clean >= p.lower) washed++;
  }
  const up = rescanY(s);
  return {
    mapped: Math.min(CELL_COUNT, mapped),
    zones: ZONES_FROM.filter((from) => s >= from).length,
    washed: Math.min(CELL_COUNT, washed),
    shaded: rescanBeat(s) <= 0 ? 0 : BLOBS.filter((b) => up > b.v).length,
  };
}

/**
 * The same story on the software's facade map, for a browser that cannot draw the scene: the passes washed on
 * each panel (0, a half, 1). Once the re-scan has passed a panel with debris on it, the panel is due again.
 */
export function storyCells(s: number): number[] {
  const clean = cleanTime(s);
  const up = rescanBeat(s) > 0 ? rescanY(s) : -Infinity;
  return PLAN.map((p, i) => (clean <= 0 || (CELLS[i].debris > DEBRIS_FROM && up > p.y) ? 0 : clean >= p.lower ? 1 : clean >= p.upper ? 0.5 : 0));
}
/** The build-up a panel is shaded from, as the facade map shades it. */
const DEBRIS_FROM = 0.12;
