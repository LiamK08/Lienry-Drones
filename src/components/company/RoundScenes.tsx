"use client";

import type { ReactNode } from "react";
import { Drawing, Facade, Drone, DRONE_AT, Trailer, hoseAt, hosePath, reelAt, type Pane } from "@/components/drawings/kit";
import styles from "./RoundPanel.module.css";

/** Every drawing stands on one ground line, at the same height in the same box, so the three read as one. */
const W = 400;
const GROUND = 292;

function Scene({ children }: { children: ReactNode }) {
  return (
    <Drawing viewBox={`0 0 ${W} 300`} className="block h-auto w-full overflow-visible">
      {children}
    </Drawing>
  );
}

/** The building both the first and the last drawing show: the same one, being washed and as a plan. */
const TOWER = { x: 222, y: 84, w: 150, h: GROUND - 84, cols: 6, rows: 9 } as const;

function Washing() {
  const drone = { x: 118, y: 150, scale: 0.62, facing: "right" } as const;
  const trailer = { x: 96, y: GROUND, scale: 0.72, facing: "left" } as const;
  // Clean above the drone's reach, being washed at it, and dull below, with a little debris still to come.
  const pane = (r: number, c: number): Pane => (r < 4 || (r === 4 && c < 3) ? "glass" : (r === 7 && c > 1 && c < 4) ? "mark" : "dull");
  const hose = hosePath(reelAt(trailer), hoseAt(drone), -18);
  return (
    <Scene>
      <Facade {...TOWER} pane={pane} floors className={styles.wash} />
      <Trailer {...trailer} load="out" />
      <path d={hose} strokeWidth="5" stroke="var(--d-face)" />
      <path d={hose} strokeWidth="2.5" stroke="var(--d-line)" />
      <Drone {...drone} spray reach={34} />
    </Scene>
  );
}

function Portrait() {
  const scale = 1.18;
  const y = GROUND - DRONE_AT.feet * scale;
  // Its hose lies along the ground, back towards the building it came from.
  const [hx, hy] = hoseAt({ x: 208, y, scale });
  const hose = `M0 ${GROUND - 3}C70 ${GROUND - 3} 236 ${GROUND + 1} ${hx + 26} ${GROUND - 26}C${hx + 34} ${GROUND - 48} ${hx + 10} ${hy + 22} ${hx} ${hy}`;
  return (
    <Scene>
      <path d={hose} strokeWidth="2.5" stroke="var(--d-line)" />
      <Drone x={208} y={y} scale={scale} />
    </Scene>
  );
}

function Plan() {
  const { x, y, w, h, cols, rows } = TOWER;
  const at = { ...TOWER, x: x - 118 };
  const step = (h - 12) / rows;
  // The flight, floor by floor, down the face, up from beside our trailer.
  const start = [at.x - 26, GROUND - 20] as const;
  let path = `M${start[0]} ${start[1]}V${y + 6 + step / 2}`;
  for (let r = 0; r < rows; r++) {
    const row = y + 6 + step * (r + 0.5);
    const [from, to] = r % 2 ? [at.x + w - 16, at.x + 16] : [at.x + 16, at.x + w - 16];
    path += `L${from} ${row.toFixed(1)}L${to} ${row.toFixed(1)}`;
  }
  return (
    <Scene>
      <Facade {...at} pane={() => "off"} floors />
      {Array.from({ length: cols - 1 }, (_, c) => (
        <path key={c} d={`M${at.x + 6 + ((w - 12) * (c + 1)) / cols} ${y}V${GROUND}`} stroke="var(--d-soft)" strokeWidth="1" strokeOpacity=".7" />
      ))}
      <path d={path} pathLength={100} strokeWidth="2.5" stroke="var(--d-line)" className={styles.flight} />
      <circle cx={start[0]} cy={start[1]} r="4.5" fill="var(--d-face)" strokeWidth="2.5" stroke="var(--d-line)" />
      {/* Its height and its width, as an architect marks them. */}
      <g stroke="var(--d-line)" strokeWidth="1">
        <path d={`M${at.x + w + 12} ${y}h32M${at.x + w + 34} ${y - 6}V${GROUND}M${at.x + w + 29} ${y + 5}l10-10M${at.x + w + 29} ${GROUND + 5}l10-10`} />
        <path d={`M${at.x - 12} ${y}h-32M${at.x - 34} ${y - 6}V${y + step * 4 + 6}M${at.x - 39} ${y + 5}l10-10M${at.x - 12} ${y + step * 4 + 6}h-32M${at.x - 39} ${y + step * 4 + 11}l10-10`} strokeOpacity=".55" />
      </g>
    </Scene>
  );
}

const scenes = [Washing, Portrait, Plan];

/** The round's three drawings, in the order of its facts. Client drawings: their lines are sent once, in the HTML. */
export function RoundScene({ n }: { n: number }) {
  const Drawn = scenes[n];
  return Drawn ? <Drawn /> : null;
}
