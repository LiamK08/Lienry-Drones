"use client";

import { Dock, Drawing, Facade, Drone, Tap, hoseAt, hosePath, nozzleAt } from "@/components/drawings/kit";
import s from "./ExpectCards.module.css";

// Client drawings, like every large one: their lines are sent once, in the HTML.

/** The fit check's first questions as a drawing: the tower's height on a measure, the dock's spot on its roof,
 *  the tap beside it. The panes wash down to where the drone hovers. */
export function BuildingDrawing() {
  const drone = { x: 316, y: 158, scale: 0.4 };
  return (
    <Drawing viewBox="0 0 384 280" preserveAspectRatio="xMidYMax slice" className={s.drawing}>
      <g className={s.measure}>
        <path d="M92 86v170" strokeDasharray="1 5" strokeWidth="2" />
        <path d="M84 86h16M84 256h16" strokeWidth="2" />
      </g>
      <rect x="120" y="86" width="136" height="170" fill="var(--d-face)" stroke="none" />
      <Facade x={120} y={86} w={136} h={170} cols={6} rows={8} />
      <g className={s.panes}>
        <Facade x={120} y={86} w={136} h={170} cols={6} rows={8} frame={false} pane={(r) => (r < 5 ? "glass" : "off")} />
      </g>
      <Dock x={168} y={85} scale={0.54} open />
      <Tap x={222} y={85} scale={0.82} />
      <path d={hosePath([168, 60], hoseAt(drone), 34)} strokeWidth="2" stroke="var(--d-line)" />
      <Drone {...drone} spray reach={34} />
      <path d="M0 256h384" stroke="var(--d-soft)" strokeWidth="2" />
    </Drawing>
  );
}

/** The system at work, close up: the drone on its hose from the dock, its water on a wall of glass. */
export function SystemDrawing() {
  const drone = { x: 232, y: 104, scale: 0.86 };
  const [nx, ny] = nozzleAt(drone);
  return (
    <Drawing ground="accent" viewBox="0 0 384 280" preserveAspectRatio="xMidYMid slice" className={s.drawing}>
      <Facade x={-58} y={-20} w={136} h={330} cols={2} rows={4} gap={7} inset={9} pane={(r) => (r < 2 ? "glass" : "dull")} />
      <path d={`M${78} ${ny - 20}q6 20 0 40`} stroke="var(--d-water)" strokeWidth="2" />
      <path d={hosePath([316, 222], hoseAt(drone), 26)} strokeWidth="3.5" stroke="var(--d-line)" />
      <path d={hosePath([316, 222], hoseAt(drone), 26)} strokeWidth="1.5" stroke="var(--d-water)" className={s.flow} />
      <Dock x={316} y={266} scale={0.74} open />
      <Drone {...drone} spray reach={Math.round((nx - 78) / 0.86) - 6} />
      <path d="M78 266h306" stroke="var(--d-soft)" strokeWidth="2" />
    </Drawing>
  );
}

/** What comes back: the dock, shut and lit with the drone parked in it, ticked. */
export function DockDrawing() {
  return (
    <Drawing ground="night" viewBox="0 0 384 280" preserveAspectRatio="xMidYMax slice" className={s.drawing}>
      <Dock x={192} y={246} scale={2.05} parked />
      <path d="M0 246h384" stroke="var(--d-soft)" strokeWidth="2" />
      <g className={s.tick}>
        <circle cx="306" cy="98" r="27" fill="var(--color-white)" stroke="var(--color-night)" strokeWidth="6" />
        <path d="m294 99 8.5 8.5 16-18" pathLength="1" stroke="var(--color-accent)" strokeWidth="3.5" />
      </g>
    </Drawing>
  );
}

/** Under the form's confirmation: the drone away on its hose, its dock open below. */
export function SentDrawing() {
  const away = { x: 200, y: 134, scale: 0.92 };
  return (
    <div aria-hidden="true" className={s.sent}>
      <Drawing viewBox="0 0 400 440" preserveAspectRatio="xMidYMax slice" className={s.drawing}>
        <path d={hosePath([200, 346], hoseAt(away), 40)} stroke="var(--d-line)" strokeWidth="3" />
        <Dock x={200} y={392} scale={0.95} open />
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
