"use client";

import { useId } from "react";
import { RowLife } from "@/components/blocks/RowLife";
import { DRIVE, HouseWorld } from "@/components/drawings/HouseWorld";
import { Drawing, Drone, Facade, Trailer, hoseAt, nozzleAt, reelAt } from "@/components/drawings/kit";
import styles from "./TrailerScene.module.css";

const r1 = (v: number) => Math.round(v * 10) / 10;

type Set = { trailer: { x: number; y: number; scale: number }; drone: { x: number; y: number; scale: number; facing: "left" | "right" } };
const HOUSE: Set = { trailer: { x: 176, y: DRIVE, scale: 1.05 }, drone: { x: 46, y: 406, scale: 0.48, facing: "right" } };
const BLOCK: Set = { trailer: { x: 262, y: 462, scale: 0.92 }, drone: { x: 292, y: 176, scale: 0.46, facing: "left" } };
const REACH = 40;

/** The drone at the glass with its hose up from the trailer, water running in it. */
function Clean({ id, at: { trailer: TRAILER, drone: AT } }: { id: string; at: Set }) {
  const [rx, ry] = reelAt(TRAILER);
  const [hx, hy] = hoseAt(AT);
  const way = AT.facing === "right" ? 1 : -1;
  const d = `M${rx} ${ry}C${rx} ${r1(ry - Math.min(150, (ry - hy) * 0.4))} ${hx + 4} ${r1(hy + Math.min(150, (ry - hy) * 0.55))} ${hx} ${hy}`;
  const [nx, ny] = nozzleAt(AT);
  const w = AT.scale;
  const hit = nx + (REACH + 6) * w * way;
  return (
    <>
      <defs>
        <radialGradient id={`${id}-hit`}>
          <stop offset="0" stopColor="var(--color-white)" stopOpacity=".95" />
          <stop offset=".4" stopColor="var(--color-white)" stopOpacity=".35" />
          <stop offset="1" stopColor="var(--color-white)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-under`}>
          <stop offset="0" stopColor="var(--color-accent-hover)" stopOpacity="0.5" />
          <stop offset="1" stopColor="var(--color-accent-hover)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={TRAILER.x + 8 * TRAILER.scale} cy={TRAILER.y + 1} rx={92 * TRAILER.scale} ry={9 * TRAILER.scale} fill={`url(#${id}-under)`} stroke="none" />
      <Trailer {...TRAILER} load="out" />
      <path d={d} stroke="var(--color-night)" strokeWidth="5.5" />
      <path d={d} stroke="var(--color-accent-on-dark)" strokeWidth="3.5" />
      <path d={d} className={styles.water} stroke="var(--color-white)" strokeWidth="1.75" />
      <g className={styles.hover}>
        <path d={`M${r1(nx - 2 * way)} ${r1(ny - 3 * w)}L${r1(hit)} ${r1(ny - 36 * w)}V${r1(ny + 40 * w)}L${r1(nx - 2 * way)} ${r1(ny + 3 * w)}z`} fill="var(--color-white)" fillOpacity=".22" stroke="none" />
        <Drone {...AT} spray reach={REACH} />
      </g>
      <ellipse className={styles.splash} cx={hit} cy={ny} rx={26 * w} ry={62 * w} fill={`url(#${id}-hit)`} stroke="none" />
    </>
  );
}

/**
 * A clean at a house, drawn in code because no render shows the trailer: it fills the box it is put in, anchored so
 * what matters stays in the frame. In a feature row (GlassScene) the card stands over the right half of a wide frame
 * and the foot of a tall one, so the subject keeps to the left and the upper part.
 */
export function TrailerScene({ alt }: { alt: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <RowLife className={styles.scene}>
      <Drawing role="img" aria-label={alt} aria-hidden={undefined} viewBox="0 0 700 800" preserveAspectRatio="xMidYMin slice" className={styles.art}>
        <g transform="translate(38 -120) scale(1.08)">
          <HouseWorld id={`${uid}h`} clean={{ glass: false, panels: 1, drive: 0 }}>
            <Clean id={uid} at={HOUSE} />
          </HouseWorld>
        </g>
      </Drawing>
    </RowLife>
  );
}

/** The block's own frame: where it stands, and how far down its glass is washed. */
const FRONT = { x: -84, y: 74, w: 288, h: 366, cols: 7, rows: 7 } as const;
const washed = (r: number, c: number) => (r < 2 || (r === 2 && c > 3) ? "glass" : "dull");

/**
 * The same at an apartment block: it stands at the left with our trailer on the drive beside it, and the drone works down
 * its end on the hose. The block, its lift room and its balconies are a drawing, no real building.
 */
export function BlockScene({ alt }: { alt: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const g = (name: string) => `url(#${id}-${name})`;
  const pw = FRONT.w / FRONT.cols;
  const ph = FRONT.h / FRONT.rows;
  return (
    <RowLife className={styles.scene}>
      <Drawing role="img" aria-label={alt} aria-hidden={undefined} viewBox="0 0 700 800" preserveAspectRatio="xMidYMin slice" className={styles.art}>
        <defs>
          <linearGradient id={`${id}-sky`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="440">
            <stop offset="0" stopColor="var(--color-accent-on-dark)" />
            <stop offset=".55" stopColor="var(--color-sky)" />
            <stop offset="1" stopColor="var(--color-white)" />
          </linearGradient>
          <linearGradient id={`${id}-drive`} gradientUnits="userSpaceOnUse" x1="0" y1="440" x2="0" y2="800">
            <stop offset="0" stopColor="var(--color-white)" />
            <stop offset="1" stopColor="color-mix(in srgb, var(--color-water) 46%, var(--color-white))" />
          </linearGradient>
          <linearGradient id={`${id}-lawn`} gradientUnits="userSpaceOnUse" x1="0" y1="440" x2="0" y2="800">
            <stop offset="0" stopColor="color-mix(in srgb, var(--color-water) 34%, var(--color-white))" />
            <stop offset="1" stopColor="color-mix(in srgb, var(--color-water) 78%, var(--color-accent))" />
          </linearGradient>
          <linearGradient id={`${id}-side`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="color-mix(in srgb, var(--color-accent) 24%, var(--color-white))" />
            <stop offset="1" stopColor="color-mix(in srgb, var(--color-accent) 40%, var(--color-white))" />
          </linearGradient>
        </defs>
        <path d="M0 0h700v800H0z" fill={g("sky")} stroke="none" />
        <circle cx="520" cy="150" r="58" fill="var(--color-white)" fillOpacity=".55" stroke="none" />
        {/* The street behind, far off, and the hedge along the drive. */}
        <path d="M0 440V330h40v-26h58v62h30v-34h46v52h60v-70h52v30h44v-54h40v92h38v-40h62v-32h50v60h36v-26h64v96z" fill="var(--color-white)" fillOpacity=".62" stroke="none" transform="translate(120 0)" />
        <path d="M0 436h700v364H0z" fill={g("lawn")} stroke="none" />
        <path d="M196 436h250l210 364H70z" fill={g("drive")} stroke="none" />
        <path d="M196 436 70 800M446 436l210 364" stroke="var(--d-line)" strokeOpacity=".5" />
        <path d="M440 440c6-26 34-34 52-20 12-20 44-20 56 0 16-16 46-10 52 10 14-12 40-8 46 10h54v12H440z" fill="color-mix(in srgb, var(--color-water) 62%, var(--color-white))" stroke="var(--d-line)" strokeOpacity=".45" />
        {/* The block: its front, its end in shade, the lift room, and a balcony to every second pair of windows. */}
        <path d={`M20 ${FRONT.y}V${FRONT.y - 30}h84v30z`} fill="var(--color-white)" stroke="var(--d-line)" />
        <path d={`M${FRONT.x} ${FRONT.y}h${FRONT.w}v${FRONT.h}h${-FRONT.w}z`} fill="var(--color-white)" stroke="var(--d-line)" />
        <path d={`M${FRONT.x + FRONT.w} ${FRONT.y}l20 12v${FRONT.h - 20}l-20 8z`} fill={g("side")} stroke="var(--d-line)" />
        <Facade {...FRONT} inset={9} gap={9} pane={washed} floors frame={false} />
        <path
          d={Array.from({ length: FRONT.rows - 1 }, (_, r) => [1, 4].map((c) => `M${r1(FRONT.x + c * pw + 2)} ${r1(FRONT.y + (r + 1) * ph - 20)}h${r1(pw * 2 - 4)}v18h${r1(4 - pw * 2)}z`).join("")).join("")}
          fill="var(--color-white)"
          stroke="var(--d-line)"
        />
        <path d={`M${FRONT.x - 6} ${FRONT.y}h${FRONT.w + 12}`} stroke="var(--d-line)" strokeWidth="3" />
        <Clean id={id} at={BLOCK} />
      </Drawing>
    </RowLife>
  );
}
