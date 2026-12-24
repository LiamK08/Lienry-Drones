"use client";

import { useId } from "react";
import { RowLife } from "@/components/blocks/RowLife";
import { DRIVE, HouseWorld } from "@/components/drawings/HouseWorld";
import { Drawing, Drone, Trailer, hoseAt, nozzleAt, reelAt } from "@/components/drawings/kit";
import styles from "./TrailerScene.module.css";

const r1 = (v: number) => Math.round(v * 10) / 10;

const TRAILER = { x: 176, y: DRIVE, scale: 1.05 };
const AT = { x: 46, y: 406, scale: 0.48, facing: "right" as const };
const REACH = 40;

/** The drone at the glass with its hose up from the trailer, water running in it. */
function Clean({ id }: { id: string }) {
  const [rx, ry] = reelAt(TRAILER);
  const [hx, hy] = hoseAt(AT);
  const d = `M${rx} ${ry}C${rx} ${ry - 34} ${hx + 4} ${hy + 110} ${hx} ${hy}`;
  const [nx, ny] = nozzleAt(AT);
  const w = AT.scale;
  const hit = nx + (REACH + 6) * w;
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
        <path d={`M${r1(nx - 2)} ${r1(ny - 3 * w)}L${r1(hit)} ${r1(ny - 36 * w)}V${r1(ny + 40 * w)}L${r1(nx - 2)} ${r1(ny + 3 * w)}z`} fill="var(--color-white)" fillOpacity=".22" stroke="none" />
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
            <Clean id={uid} />
          </HouseWorld>
        </g>
      </Drawing>
    </RowLife>
  );
}
