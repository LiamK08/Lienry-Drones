import type { CSSProperties } from "react";

/** The narrow phone bands a second hold can cover: below 340, 360 or 375px. */
const NARROW = {
  340: "max-[21.25rem]:min-h-[calc(var(--lines-narrow)*1lh)]",
  360: "max-[22.5rem]:min-h-[calc(var(--lines-narrow)*1lh)]",
  375: "max-[23.4375rem]:min-h-[calc(var(--lines-narrow)*1lh)]",
} as const;

/** A hold for the narrowest phones only: `lines` below `below` px. */
export type NarrowHold = { lines: number; below: keyof typeof NARROW };

/**
 * Below 768 a hero h1 holds `lines` lines of height: the larger of the counts it wraps to in the fallback
 * font and in the web font at a phone width, so the text under the h1 never moves when the font arrives
 * (a layout shift). The web font usually wraps tighter, but on the narrowest phones it can wrap a line
 * more: `narrow` holds that larger count below 340, 360 or 375px.
 */
export const holdLines = (lines?: number, narrow?: NarrowHold): { className: string; style?: CSSProperties } => {
  if (!lines && !narrow) return { className: "" };
  return {
    className: [lines ? "max-md:min-h-[calc(var(--lines)*1lh)]" : "", narrow ? NARROW[narrow.below] : ""].filter(Boolean).join(" "),
    style: { ...(lines ? { "--lines": lines } : null), ...(narrow ? { "--lines-narrow": narrow.lines } : null) } as CSSProperties,
  };
};
