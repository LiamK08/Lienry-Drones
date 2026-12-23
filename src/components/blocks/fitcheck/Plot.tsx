"use client";

import { useState, type CSSProperties } from "react";
import { fitCheck } from "@/content/home";
import { IconButton } from "@/components/ui/IconButton";
import { useOnScreen, usePrefersReducedMotion } from "@/lib/hooks";
import { usePageVisible } from "@/components/home/useScenes";
import { Building } from "./Building";
import styles from "./FitCheck.module.css";
import { all, type Answers, type Verdict } from "./model";
import { ZoneBar } from "./parts";

const { panel } = fitCheck;

// Where the phone strip looks for each statement: a point of the drawing, and how close.
const views: Record<string, readonly [x: number, y: number, zoom: number]> = {
  height: [300, 318, 1.06],
  dock: [300, 150, 2.1],
  supply: [365, 245, 1.55],
  surfaces: [320, 330, 1.55],
  regular: [440, 150, 1.9],
  "height-work": [235, 285, 1.7],
  remote: [320, 325, 1.12],
};
const whole = [295, 318, 1.04] as const;

/**
 * The console's other half: the visitor's building on the accent running to pale glass, drawing itself as they
 * answer (Building.tsx), with the score so far on one white card over its corner. From 1024 the drawing fills
 * the panel; below it the panel is a strip over the statement, and a camera goes to the part being asked about.
 * Once the result shows, the score moves to the console, the drone washes the building over and over, and the
 * card's place is taken by the button that pauses it.
 */
export function Plot({ answers, asking, lit, done, work, shown, pct, verdict, className = "" }: { answers: Answers; asking?: string; lit?: string; done: boolean; work: boolean; shown: number; pct: number; verdict: Verdict; className?: string }) {
  const [ref, onScreen] = useOnScreen<HTMLDivElement>();
  const visible = usePageVisible();
  const reduce = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const answered = all.some((q) => answers[q.id]);
  const [fx, fy, z] = (asking && views[asking]) || whole;
  const flies = work && !reduce && answers.remote !== "no";

  return (
    <div ref={ref} data-tall={work ? "" : undefined} className={`${styles.strip} ground-glass relative overflow-hidden ${className}`}>
      <div className={styles.camera} style={{ "--fx": fx, "--fy": fy, "--z": z } as CSSProperties}>
        <Building answers={answers} asking={asking} lit={lit} work={work} run={onScreen && visible && !paused} />
      </div>
      {done ? null : (
        <div aria-hidden="true" className="absolute bottom-3 right-3 w-[7.25rem] rounded-card bg-white p-3 text-ink shadow-float lg:bottom-5 lg:right-5 lg:w-[12.25rem] lg:p-4">
          {answered ? (
            <>
              <p className="flex items-baseline gap-1.5">
                <span className="font-display text-[2rem] leading-none tracking-[-0.03em] tabular-nums lg:text-[3.25rem]">{shown}</span>
                <span className="text-small leading-none text-muted">
                  {panel.outOf}
                  <span className="max-lg:hidden"> {panel.soFar}</span>
                </span>
              </p>
              <ZoneBar pct={pct} zone={verdict.zone} done={false} labels={false} className="mt-2.5 lg:mt-3.5" />
              <p className="mt-2.5 text-small font-medium leading-[1.3] max-lg:hidden">{verdict.title}</p>
            </>
          ) : (
            <>
              <p className="text-small font-medium leading-[1.3]">{panel.waiting}</p>
              <ZoneBar pct={0} zone={null} done={false} labels={false} className="mt-2.5 lg:mt-3" />
            </>
          )}
        </div>
      )}
      {flies ? (
        <div className="on-dark absolute bottom-3 right-3 lg:bottom-5 lg:right-5">
          <IconButton label={paused ? panel.play : panel.pause} onClick={() => setPaused((p) => !p)} className="border-white! bg-white text-ink! hover:bg-tint!">
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="currentColor">
              <path d={paused ? "M5 3.5v9l7.5-4.5L5 3.5Z" : "M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z"} />
            </svg>
          </IconButton>
        </div>
      ) : null}
    </div>
  );
}
