"use client";

import { useId } from "react";
import { DRIVE, HouseWorld } from "@/components/drawings/HouseWorld";
import { Drawing, Drone, DRONE_AT, Trailer, hoseAt, hosePath, reelAt } from "@/components/drawings/kit";
import { useOnScreen } from "@/lib/hooks";
import styles from "./HouseScene.module.css";

/** "arriving": the trailer coming up the drive, the drone packed on it. "ready": parked, the drone lifting off
 *  beside it. "packed": the clean house, the trailer packed up to leave. */
export type HouseSceneId = "arriving" | "ready" | "packed";

const TRAILER = { x: 176, y: DRIVE + 18, scale: 1.12 } as const;
const BAR = TRAILER.x + 101 * TRAILER.scale;

/** What tows the trailer: a plain van from the side, its tow ball at (x, y), driving right. No name on it. */
function Van({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} stroke="var(--d-line)">
      <path d="M-4-22.5h14" strokeWidth="2.5" />
      <path d="M8-16v-70a10 10 0 0 1 10-10h92c13 0 22 5 30 16l17 24c18 3 31 8 31 24v16z" fill="var(--d-face)" />
      <path d="M118-86h-6v30h42l-12-18c-6-8-12-12-24-12z" fill="var(--d-glass)" />
      <path d="M112-86h6c12 0 18 4 24 12l3 4-14 14h-19z" fill="var(--color-white)" fillOpacity=".4" stroke="none" />
      <path d="M104-90v74M62-90v74M8-42h180" strokeOpacity=".45" strokeWidth="1" />
      <path d="M96-50h-9M116-46h9" strokeWidth="2" />
      <path d="M178-46h8a22 22 0 0 1 2 9h-10z" fill="var(--d-glow)" stroke="none" />
      <path d="M8-56h4v14H8z" fill="var(--d-glow)" stroke="none" />
      {[46, 150].map((cx) => (
        <g key={cx}>
          <path d={`M${cx - 20}-16a20 20 0 0 1 40 0`} fill="var(--d-shade)" />
          <g data-wheel="">
            <circle cx={cx} cy="-14" r="14" fill="var(--d-face)" strokeWidth="2.5" />
            <circle cx={cx} cy="-14" r="7.5" />
            <path d={`M${cx}-21.5v15M${cx - 7.5}-14h15`} />
          </g>
        </g>
      ))}
    </g>
  );
}

/**
 * The house of the homes page's story, at both ends of a clean, drawn in code: no render shows the trailer. Three
 * wide by four tall, filling the box it is put in, its subject in the middle three fifths so a wide crop keeps it.
 * "arriving" rolls in once as it comes on screen. Still under reduced motion.
 */
export function HouseScene({ scene, className = "" }: { scene: HouseSceneId; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [ref, seen] = useOnScreen<HTMLDivElement>("0px", 0.35);
  const clean = scene === "packed";
  const drone = { x: 104, y: 366, scale: 0.36, facing: "right" as const };
  const hose = hosePath(reelAt(TRAILER), hoseAt(drone), 20);
  const shadow = (cx: number, rx: number) => <ellipse cx={cx} cy={DRIVE + 19} rx={rx} ry="8" fill={`url(#${id}-under)`} stroke="none" />;
  return (
    <div ref={ref} className={`h-full w-full ${className}`}>
      <Drawing viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" data-scene={scene} data-seen={seen ? "" : undefined} className={`block h-full w-full ${styles.scene}`}>
        <HouseWorld id={id} clean={{ glass: clean, panels: clean ? 1 : 0, drive: clean ? 1 : 0 }}>
          <g className={styles.rig}>
            {shadow(TRAILER.x + 4, 108)}
            {shadow(BAR + 108, 122)}
            <Trailer {...TRAILER} load={scene === "ready" ? "out" : "packed"} />
            <Van x={BAR} y={TRAILER.y} scale={1.12} />
          </g>
          {scene === "ready" ? (
            <>
              <ellipse cx={drone.x} cy={DRIVE + 14} rx="46" ry="5" fill={`url(#${id}-under)`} stroke="none" />
              <g className={styles.hose} style={{ transformOrigin: `0 ${reelAt(TRAILER)[1]}px` }}>
                <path d={hose} stroke="var(--d-line)" strokeWidth="5" />
                <path d={hose} stroke="var(--d-water)" strokeWidth="2.5" />
              </g>
              <g className={styles.lift} style={{ "--from": `${DRIVE + 14 - DRONE_AT.feet * drone.scale - drone.y}px` } as React.CSSProperties}>
                <Drone {...drone} lance={false} />
              </g>
            </>
          ) : null}
        </HouseWorld>
      </Drawing>
    </div>
  );
}
