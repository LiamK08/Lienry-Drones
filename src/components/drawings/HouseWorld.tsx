import type { ReactNode } from "react";
import { House, type Pane } from "@/components/drawings/kit";

// The house every scene of a home clean stands at, drawn in the kit's hand over a painted afternoon: the kit's own
// house from the front, a hedge, two trees, and the drive running from its doors to the viewer. In its own units,
// about 600 wide: the house stands on GROUND and the trailer on DRIVE.

export const GROUND = 470;
export const DRIVE = 560;
const HOUSE = { x: 318, scale: 1.62 } as const;
/** The drive, a wedge from the gabled room to the foot of the picture: its left and right edges at a height. */
const edge = (y: number) => {
  const t = (y - GROUND) / 330;
  return [HOUSE.x - 14 - 96 * t, HOUSE.x + 178 + 190 * t] as const;
};
const ROWS = [470, 492, 520, 556, 602, 660, 732, 822, 930];
const COLS = 7;

/** The drive's pavers, as two paths: the washed ones and the rest. `washed` is 0 to 1, from the house down. */
function pavers(washed: number) {
  let clean = "";
  let dull = "";
  for (let r = 0; r < ROWS.length - 1; r++) {
    const [a, b] = [edge(ROWS[r]), edge(ROWS[r + 1])];
    for (let c = 0; c < COLS; c++) {
      const at = (e: readonly [number, number], k: number) => Math.round((e[0] + ((e[1] - e[0]) * k) / COLS) * 10) / 10;
      const d = `M${at(a, c)} ${ROWS[r]}H${at(a, c + 1)}L${at(b, c + 1)} ${ROWS[r + 1]}H${at(b, c)}z`;
      if ((r * COLS + c + 0.5) / ((ROWS.length - 1) * COLS) < washed) clean += d;
      else dull += d;
    }
  }
  return { clean, dull };
}

/** The boughs of a tree, from its foot. */
const TREE = "M0 0c-3-22-2-44 1-66M1-34c8-5 13-11 16-19M0-46c-7-4-11-9-14-16";

function Tree({ x, y, scale, id }: { x: number; y: number; scale: number; id: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-4-52c-24 4-44-10-42-31 1-13 11-21 21-23-3-22 14-38 34-36 17 2 27 14 28 28 15 2 25 14 23 30-2 20-22 32-44 28-5 7-14 9-20 4z" fill={`url(#${id}-leaf)`} stroke="var(--d-line)" strokeOpacity=".55" />
      <path d={TREE} stroke="var(--d-line)" strokeOpacity=".7" strokeWidth="2.5" />
    </g>
  );
}

/** The sky, the garden, the house and the drive, 0 to 600 across and as tall as the frame needs. `clean` is what has
 *  been washed; `children` stand on the drive, over all of it. */
export function HouseWorld({ id, clean, children }: { id: string; clean: { glass: boolean; panels: number; drive: number }; children?: ReactNode }) {
  const drive = pavers(clean.drive);
  const g = (name: string) => `url(#${id}-${name})`;
  const done = clean.panels >= 1 && clean.glass;
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={GROUND}>
          <stop offset="0" stopColor="var(--color-accent-on-dark)" />
          <stop offset=".55" stopColor="var(--color-sky)" />
          <stop offset="1" stopColor="var(--color-white)" />
        </linearGradient>
        <linearGradient id={`${id}-lawn`} gradientUnits="userSpaceOnUse" x1="0" y1={GROUND} x2="0" y2="800">
          <stop offset="0" stopColor="color-mix(in srgb, var(--color-water) 34%, var(--color-white))" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--color-water) 78%, var(--color-accent))" />
        </linearGradient>
        <linearGradient id={`${id}-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="color-mix(in srgb, var(--color-water) 40%, var(--color-white))" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--color-water) 88%, var(--color-accent))" />
        </linearGradient>
        <linearGradient id={`${id}-paved`} gradientUnits="userSpaceOnUse" x1="0" y1={GROUND} x2="0" y2="800">
          <stop offset="0" stopColor="var(--color-white)" />
          <stop offset="1" stopColor="var(--color-tint)" />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor="var(--color-white)" />
          <stop offset=".3" stopColor="var(--color-white)" stopOpacity=".7" />
          <stop offset="1" stopColor="var(--color-white)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-under`}>
          <stop offset="0" stopColor="var(--color-accent-hover)" stopOpacity=".5" />
          <stop offset="1" stopColor="var(--color-accent-hover)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M-300-200h1300V480H-300z" fill={g("sky")} stroke="none" />
      <circle cx="96" cy="120" r="150" fill={g("sun")} stroke="none" />
      <g fill="var(--color-white)" fillOpacity=".75" stroke="none">
        <path d="M352 118c4-16 22-22 36-14 6-18 32-22 42-4 14-6 30 2 30 18z" />
        <path d="M-40 214c4-12 18-17 28-10 6-14 26-16 34-2 11-4 22 2 22 12zM556 196c3-10 14-14 23-8 5-12 21-14 28-2 9-4 19 1 19 10z" fillOpacity=".55" />
      </g>
      {/* Behind the house: hills, two trees and the hedge. */}
      <path d={`M-300 ${GROUND}V392c80-34 150-40 232-22 90-34 196-40 300-12 96-34 214-34 320-2 130-26 260-20 448 26v88z`} fill="color-mix(in srgb, var(--color-water) 30%, var(--color-white))" stroke="none" />
      <Tree x={36} y={GROUND} scale={1.7} id={id} />
      <Tree x={574} y={GROUND} scale={1.35} id={id} />
      <path d={`M-300 ${GROUND}v-34q10-12 22-6 10-12 24-5 12-11 25-4 12-10 26-3 12-10 25-3 12-9 26-2 12-10 26-3 12-9 25-3 12-10 26-3 12-9 24-2 12-9 22 0v68zM534 ${GROUND}v-30q10-11 22-5 12-10 25-3 12-10 26-3 12-9 26-2 12-10 26-3 12-9 25-3 12-10 26-3 12-9 24-2 12-9 40 0l220 20v34z`} fill="color-mix(in srgb, var(--color-water) 62%, var(--color-white))" stroke="var(--d-line)" strokeOpacity=".35" />
      <path d={`M-300 ${GROUND}h1300v430H-300z`} fill={g("lawn")} stroke="none" />
      {/* The drive, washed from the house down. */}
      <path d={drive.dull} fill="var(--color-map-pending)" stroke="color-mix(in srgb, var(--color-border-strong) 45%, var(--color-white))" strokeWidth="1" />
      {clean.drive < 1 ? <path d="M336 520c18 8 30 4 44 12M300 612c26-8 48 10 82 4M430 566c14 10 34 6 52 14M352 690c30 10 66-4 98 8M256 740c26 4 40-6 66 2" stroke="var(--color-border-strong)" strokeOpacity=".3" strokeWidth="7" /> : null}
      <path d={drive.clean} fill={g("paved")} stroke="color-mix(in srgb, var(--color-accent) 26%, var(--color-white))" strokeWidth="1" />
      <ellipse cx={HOUSE.x - 6} cy={GROUND + 2} rx="262" ry="9" fill={g("under")} stroke="none" />
      <House x={HOUSE.x} y={GROUND} scale={HOUSE.scale} glass={clean.glass} panel={(r, c): Pane => (r * 4 + c < clean.panels * 8 ? "glass" : "dull")} />
      {/* What dulls it: streaks down the panes and dust on the panels; once washed, two bands of reflected sky. */}
      <g transform={`translate(${HOUSE.x} ${GROUND}) scale(${HOUSE.scale})`}>
        {clean.glass ? (
          <path d="M-126-15l16-27h9l-16 27zM-62-15l16-27h9l-16 27zM14-2 46-60h11L25-2zM60-2l32-58h4v12L71-2z" fill="var(--color-white)" fillOpacity=".55" stroke="none" />
        ) : (
          <path d="M-124-40v14M-104-41v9M-95-40v17M-63-40v11M-54-41v18M-40-40v12M-32-41v8M16-57v22M25-58v13M40-57v28M61-58v18M70-57v11M84-58v24M91-57v13" stroke="var(--color-border-strong)" strokeOpacity=".5" strokeWidth="1.25" />
        )}
        {done ? <path d="M-119-90l12-22h8l-12 22zM-46-66l12-22h8l-12 22z" fill="var(--color-white)" fillOpacity=".7" stroke="none" /> : null}
      </g>
      {/* A low bed in front of the wing. */}
      <path d={`M${HOUSE.x - 230} ${GROUND + 8}v-9${"q3-11 11-10 9 0 11 10".repeat(9)}v11z`} fill="color-mix(in srgb, var(--color-water) 70%, var(--color-accent))" stroke="none" />
      {children}
    </>
  );
}
