"use client";

import { Drawing, Drone, House, Trailer, hoseAt, reelAt } from "@/components/drawings/kit";
import styles from "./SafetyBlock.module.css";

const n = (v: number) => +v.toFixed(1);

/** A hose with water in it: its wall, its ground, and the water. */
function Hose({ d, width = 9 }: { d: string; width?: number }) {
  return (
    <>
      <path d={d} stroke="var(--d-line)" strokeWidth={width} />
      <path d={d} stroke="var(--color-night)" strokeWidth={width - 3} />
      <path d={d} stroke="var(--d-water)" strokeWidth={width - 6} className={styles.water} />
    </>
  );
}

/** /commercial: the drone up close at a glass wall, its hose running down out of the picture to our trailer. */
function AtTheGlass() {
  const at = { x: 432, y: 236, scale: 1.66 };
  const [hx, hy] = hoseAt(at);
  const wall = 128;
  return (
    <Drawing ground="night" viewBox="0 0 720 460" className={styles.svg}>
      <defs>
        <linearGradient id="safety-glass" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="var(--color-accent-on-night)" stopOpacity=".5" />
          <stop offset="1" stopColor="var(--color-accent-on-night)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="safety-foot" x1="0" y1="0" x2="0" y2="1">
          <stop offset=".78" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id="safety-wall" maskUnits="userSpaceOnUse" x="0" y="0" width="720" height="460">
          <path d="M0 0H720V460H0z" fill="url(#safety-foot)" />
        </mask>
        <linearGradient id="safety-view" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="var(--color-white)" stopOpacity=".34" />
          <stop offset="1" stopColor="var(--color-white)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* The wall, edge on: the washed glass behind it, two panes and the rail between them. */}
      <g mask="url(#safety-wall)">
      <path d={`M0 0H${wall}V460H0z`} fill="url(#safety-glass)" />
      <path d={`M0 118H${wall}M0 330H${wall}`} stroke="var(--d-soft)" />
      <path d={`M${wall} 0V460M${wall + 12} 0V110M${wall + 12} 126V322M${wall + 12} 338V460`} stroke="var(--d-line)" strokeWidth="2" />
      <path d={`M${wall} 110h22v16h-22zM${wall} 322h22v16h-22z`} fill="var(--d-face)" stroke="var(--d-line)" />
      </g>
      {/* What the camera takes in: the pane from rail to rail. */}
      <path d={`M${at.x - 62} ${at.y - 4}L${wall + 14} 128V320z`} fill="url(#safety-view)" />
      <g className={styles.hover}>
        <Hose d={`M${n(hx)} ${n(hy)}C${n(hx)} 392 566 398 626 372S720 340 800 344`} />
        <Drone {...at} spray reach={62} />
      </g>
      {/* The pane is ticked as the pass goes by. */}
      <g transform={`translate(${wall - 44} 224)`}>
        <circle r="19" fill="var(--color-white)" stroke="none" />
        <path d="M-8.5 1-2.5 7 9-7" stroke="var(--color-accent)" strokeWidth="3" />
      </g>
    </Drawing>
  );
}

/** /homes-and-rentals: the house from the front, the drone nose down at its panels, fed by the hose from the trailer parked beside it, and the ladder nobody needs. */
function OverTheRoof() {
  const at = { x: 196, y: 146, scale: 0.6 };
  const tilt = 18;
  const trailer = { x: 68, y: 410, scale: 0.9 };
  const [rx, ry] = reelAt(trailer);
  const [fx, fy] = hoseAt({ ...at, facing: "right" });
  const [cos, sin] = [Math.cos((tilt * Math.PI) / 180), Math.sin((tilt * Math.PI) / 180)];
  const [hx, hy] = [n(at.x + (fx - at.x) * cos - (fy - at.y) * sin), n(at.y + (fx - at.x) * sin + (fy - at.y) * cos)];
  return (
    <Drawing ground="night" viewBox="0 0 720 460" className={styles.svg}>
      <defs>
        <radialGradient id="safety-ground" gradientUnits="userSpaceOnUse" cx="400" cy="410" r="380">
          <stop offset="0" stopColor="var(--color-accent-on-night)" stopOpacity=".42" />
          <stop offset="1" stopColor="var(--color-accent-on-night)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="safety-horizon" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="720" y2="0">
          <stop offset="0" stopColor="var(--d-line)" stopOpacity="0" />
          <stop offset=".14" stopColor="var(--d-line)" />
        </linearGradient>
        <linearGradient id="safety-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id="safety-lawn">
          <path d="M0 410H720V460H0z" fill="url(#safety-fade)" />
        </mask>
      </defs>
      <path d="M0 410H720V460H0z" fill="url(#safety-ground)" mask="url(#safety-lawn)" />
      <path d="M0 410L720 410.01" stroke="url(#safety-horizon)" strokeWidth="2" />
      <House x={408} y={410} scale={1.62} panel={(r, c) => (r === 0 || c < 2 ? "glass" : "dull")} />
      {/* The ladder, dashed and crossed out: it leans on nothing. */}
      <g>
        <g stroke="var(--d-soft)" strokeDasharray="5 6">
          <path d="M628 410 588 204M660 410 620 204" />
          <path d={Array.from({ length: 7 }, (_, i) => `M${n(622.5 - i * 5.4)} ${382 - i * 28}h32`).join("")} />
        </g>
        <path d="M596 270l58 66M654 270l-58 66" stroke="var(--color-white)" strokeWidth="3" />
      </g>
      <Trailer {...trailer} load="out" />
      <g className={styles.hover}>
        <Hose width={8} d={`M${n(rx)} ${n(ry)}C${n(rx)} 262 ${n(hx - 100 * sin)} ${n(hy + 100 * cos)} ${hx} ${hy}`} />
        <g transform={`rotate(${tilt} ${at.x} ${at.y})`}>
          <Drone {...at} facing="right" spray reach={132} />
        </g>
      </g>
    </Drawing>
  );
}

export type SafetySceneName = "glass" | "house";

/** A safety panel's drawing. A client drawing, like every large one: its lines are sent once, in the HTML. */
export function SafetyScene({ name }: { name: SafetySceneName }) {
  return name === "glass" ? <AtTheGlass /> : <OverTheRoof />;
}
