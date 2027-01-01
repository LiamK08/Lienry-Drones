import type { CSSProperties } from "react";

/**
 * The phone widths a hold can end below (px, exclusive). Each has its rule in globals.css (the hero holds),
 * written there narrowest last, so where two of an element's bands apply the narrower wins; a width added
 * here needs its rule there too.
 */
const BELOW = [768, 732, 674, 665, 656, 643, 590, 581, 571, 568, 564, 555, 553, 543, 541, 520, 514, 509, 504, 491, 486, 485, 480, 470, 468, 465, 453, 450, 447, 439, 434, 433, 422, 420, 406, 405, 398, 397, 396, 389, 387, 382, 380, 374, 371, 365, 362, 360, 356, 355, 347, 339, 338, 336, 333, 330, 328, 324] as const;

export type HoldBelow = (typeof BELOW)[number];
/** Lines held below each width: `{ 470: 3, 768: 2 }` holds three lines below 470px and two from 470 to 767. */
export type HoldBands = Partial<Record<HoldBelow, number>>;

/**
 * Below 768 a hero's h1 (and its lead) holds a height of so many lines: at each phone width, the most it
 * wraps to in the web font and in the fallbacks a phone shows before the font arrives (the size-adjusted
 * fallback on iOS, Android's own Noto Serif and Roboto), so nothing under it moves when the font arrives
 * (a layout shift). The counts step down as the screen widens, so a hold is a few bands: `{ 470: 3, 768:
 * 2 }`. Each band is the widest the count holds for, measured, so the box never keeps a line no font needs.
 * The element takes the class `hold` and one custom property per band (`--hold-470: 3`).
 */
export const holdLines = (bands?: HoldBands): { className: string; style?: CSSProperties } => {
  const keys = (bands ? Object.keys(bands).map(Number) : []).filter((k): k is HoldBelow => (BELOW as readonly number[]).includes(k));
  if (!keys.length) return { className: "" };
  return { className: "hold", style: Object.fromEntries(keys.map((k) => [`--hold-${k}`, bands![k]])) as CSSProperties };
};
