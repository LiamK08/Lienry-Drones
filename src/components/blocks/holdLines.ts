import type { CSSProperties } from "react";

/**
 * The phone widths a hold can end below (px, exclusive). Each has its rule in globals.css (the hero holds),
 * written there narrowest last, so where two of an element's bands apply the narrower wins; a width added
 * here needs its rule there too.
 */
const BELOW = [768, 742, 706, 699, 690, 686, 630, 624, 581, 568, 555, 543, 531, 521, 520, 514, 509, 486, 485, 470, 468, 465, 463, 459, 450, 447, 440, 437, 436, 428, 422, 419, 417, 406, 400, 398, 396, 389, 387, 384, 379, 374, 373, 371, 367, 362, 356, 355, 347, 345, 339, 338, 337, 336, 333, 330, 325, 324] as const;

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
