"use client";

import { Drawing, Drone, hoseAt } from "@/components/drawings/kit";
import styles from "./PanelPair.module.css";

/** The drone on its hose, which lies along the ground from the right: it rides the air a little while it is on screen.
 *  A client drawing, like every large one: its lines are sent once, in the HTML. */
export function OnTheHose() {
  const at = { x: 262, y: 226, scale: 1.12 };
  const [hx, hy] = hoseAt(at);
  const hose = `M${hx} ${hy}C${hx} 344 404 352 470 344S612 330 690 338`;
  return (
    <Drawing ground="night" viewBox="0 0 588 408" className={styles.drone}>
      <g className={styles.sway}>
        <path d={hose} stroke="var(--d-line)" strokeWidth="8" />
        <path d={hose} stroke="var(--color-night)" strokeWidth="5" />
        <path d={hose} stroke="var(--d-water)" strokeWidth="2.25" className={styles.water} />
        <Drone {...at} spray reach={70} />
      </g>
    </Drawing>
  );
}
