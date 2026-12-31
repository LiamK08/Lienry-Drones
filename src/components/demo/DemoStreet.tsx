"use client";

import { Drawing, Drone, Facade, House, Trailer, hoseAt, hosePath, reelAt } from "@/components/drawings/kit";
import { RowLife } from "@/components/blocks/RowLife";
import s from "./Demo.module.css";

const GROUND = 286;
const TRAILER = { x: 366, y: GROUND, scale: 0.72 } as const;
const DRONE = { x: 300, y: 124, scale: 0.42 } as const;

/**
 * /demo's own drawing: the business today in one picture. A house, an apartment block and our trailer parked between
 * them, the drone washing the block on a hose from the trailer's reel. The panes it has passed turn to glass once, floor by
 * floor, as the drawing comes on screen; the rotors, the spray and the water in the hose run only while it shows. Still
 * and finished under reduced motion and without script.
 */
export function DemoStreet({ label }: { label: string }) {
  const hose = hosePath(reelAt(TRAILER), hoseAt(DRONE), 30);
  return (
    <RowLife className={s.life}>
      <Drawing viewBox="0 0 640 320" preserveAspectRatio="xMidYMax slice" role="img" aria-label={label} className={s.street}>
        {/* The block: seven floors, its top four washed. */}
        <rect x="60" y="42" width="176" height={GROUND - 42} fill="var(--d-face)" stroke="none" />
        <path d="M100 42V28h46v14" fill="var(--d-face)" />
        <Facade x={60} y={42} w={176} h={GROUND - 42} cols={6} rows={7} floors />
        <g className={s.panes}>
          <Facade x={60} y={42} w={176} h={GROUND - 42} cols={6} rows={7} frame={false} pane={(r, c) => (r < 3 || (r === 3 && c > 2) ? "glass" : "off")} />
        </g>
        <House x={524} y={GROUND} scale={0.86} />
        <path d={hose} strokeWidth="4" stroke="var(--d-line)" />
        <path d={hose} strokeWidth="2" stroke="var(--d-water)" className={s.flow} />
        <Trailer {...TRAILER} load="out" />
        <Drone {...DRONE} spray reach={40} />
        <path d={`M0 ${GROUND}h640`} stroke="var(--d-soft)" strokeWidth="2" />
      </Drawing>
    </RowLife>
  );
}
