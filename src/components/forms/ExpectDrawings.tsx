"use client";

import { Drawing, Facade, Drone, Trailer, hoseAt, hosePath, nozzleAt, reelAt } from "@/components/drawings/kit";
import s from "./ExpectCards.module.css";

// Client drawings, like every large one: their lines are sent once, in the HTML.

/** A property to talk about: an apartment block's height on a measure, our trailer at its foot. The panes wash down
 *  to where the drone hovers. */
export function BlockDrawing() {
  const drone = { x: 304, y: 146, scale: 0.4 };
  const trailer = { x: 322, y: 256, scale: 0.5 };
  return (
    <Drawing viewBox="0 0 384 280" preserveAspectRatio="xMidYMax slice" className={s.drawing}>
      <g className={s.measure}>
        <path d="M72 72v184" strokeDasharray="1 5" strokeWidth="2" />
        <path d="M64 72h16M64 256h16" strokeWidth="2" />
      </g>
      <rect x="100" y="72" width="136" height="184" fill="var(--d-face)" stroke="none" />
      <path d="M128 72V60h36v12" fill="var(--d-face)" />
      <Facade x={100} y={72} w={136} h={184} cols={6} rows={8} />
      <g className={s.panes}>
        <Facade x={100} y={72} w={136} h={184} cols={6} rows={8} frame={false} pane={(r) => (r < 4 ? "glass" : "off")} />
      </g>
      <path d={hosePath(reelAt(trailer), hoseAt(drone), 16)} strokeWidth="2" stroke="var(--d-line)" />
      <Trailer {...trailer} load="out" plain />
      <Drone {...drone} spray reach={34} />
      <path d="M0 256h384" stroke="var(--d-soft)" strokeWidth="2" />
    </Drawing>
  );
}

/** The system at work, close up: the drone on its hose from our trailer, its water on a wall of windows. */
export function SystemDrawing() {
  const drone = { x: 232, y: 96, scale: 0.86 };
  const trailer = { x: 312, y: 266, scale: 0.72 };
  const [nx, ny] = nozzleAt(drone);
  const hose = hosePath(reelAt(trailer), hoseAt(drone), 18);
  return (
    <Drawing ground="accent" viewBox="0 0 384 280" preserveAspectRatio="xMidYMid slice" className={s.drawing}>
      <Facade x={-58} y={-20} w={136} h={330} cols={2} rows={4} gap={7} inset={9} pane={(r) => (r < 2 ? "glass" : "dull")} />
      <path d={`M${78} ${ny - 20}q6 20 0 40`} stroke="var(--d-water)" strokeWidth="2" />
      <path d={hose} strokeWidth="3.5" stroke="var(--d-line)" />
      <path d={hose} strokeWidth="1.5" stroke="var(--d-water)" className={s.flow} />
      <Trailer {...trailer} load="out" />
      <Drone {...drone} spray reach={Math.round((nx - 78) / 0.86) - 6} />
      <path d="M78 266h306" stroke="var(--d-soft)" strokeWidth="2" />
    </Drawing>
  );
}

/** What comes next: our trailer packed, the drone aboard, ticked. */
export function PackedDrawing() {
  return (
    <Drawing ground="night" viewBox="0 0 384 280" preserveAspectRatio="xMidYMax slice" className={s.drawing}>
      <Trailer x={172} y={246} scale={1.62} load="packed" />
      <path d="M0 246h384" stroke="var(--d-soft)" strokeWidth="2" />
      <g className={s.tick}>
        <circle cx="318" cy="92" r="27" fill="var(--color-white)" stroke="var(--color-night)" strokeWidth="6" />
        <path d="m306 93 8.500 8.500 16-18" pathLength="1" stroke="var(--color-accent)" strokeWidth="3.5" />
      </g>
    </Drawing>
  );
}

/** Under the form's confirmation: the drone up on its hose, our trailer below. */
export function SentDrawing() {
  const away = { x: 200, y: 134, scale: 0.92 };
  const trailer = { x: 176, y: 392, scale: 1.05 };
  return (
    <div aria-hidden="true" className={s.sent}>
      <Drawing viewBox="0 0 400 440" preserveAspectRatio="xMidYMax slice" className={s.drawing}>
        <path d={hosePath(reelAt(trailer), hoseAt(away), 40)} stroke="var(--d-line)" strokeWidth="3" />
        <Trailer {...trailer} load="out" />
        <Drone {...away} lance={false} />
        <path d="M0 392h400" stroke="var(--d-soft)" strokeWidth="2" />
      </Drawing>
    </div>
  );
}

/** The drone that flies the run line. */
export function RunDrone() {
  return (
    <Drawing viewBox="-150 -44 300 108" className={s.drone}>
      <Drone lance={false} facing="right" />
    </Drawing>
  );
}
