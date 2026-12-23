import type { CSSProperties } from "react";
import type { AreaId, CleanDemo } from "@/components/app/AppPanel";
import { Dock, Drawing, H1, House, Tap, hosePath, hoseAt } from "@/components/drawings/kit";
import styles from "./AppPanel.module.css";

const SCALE = 0.27;
/** Clean and dull a step further apart than the kit draws them: here the difference is the news. */
const states = { "--d-glass": "var(--color-accent-on-dark)", "--d-dull": "color-mix(in srgb, var(--color-border-strong) 24%, var(--color-white))" } as CSSProperties;
/** Where the ground is, and where the drone waits over its dock. */
const GROUND = 140;
const HOME = { x: 249, y: GROUND - 24 };
/** Where the drone hangs over each area, facing it. */
const AT: Record<AreaId, { x: number; y: number }> = {
  driveway: { x: 214, y: GROUND - 10 },
  panels: { x: 118, y: GROUND - 114 },
  windows: { x: 130, y: GROUND - 28 },
};

/**
 * The property as the app draws it: the house, its dock by the tap, and the drone at whichever area is being
 * washed. Each area turns from dull to clean as its own bar fills. Decorative: the rows below say all of it.
 */
export function AppMap({ demo, className = "" }: { demo: CleanDemo; className?: string }) {
  const washing = demo.phase === "running" && demo.step === "washing";
  const out = demo.phase === "running" && demo.step !== "sending";
  const at = washing ? demo.chosen[demo.active] : undefined;
  const share = (id: AreaId) => {
    const i = demo.chosen.indexOf(id);
    if (i < 0 || demo.phase === "choose") return 0;
    return demo.phase === "done" || i < demo.active ? 1 : i === demo.active && washing ? demo.progress / 100 : 0;
  };
  const paving = share("driveway");
  const panels = Math.round(share("panels") * 8);
  const spot = at ? AT[at] : HOME;
  return (
    <div className={`overflow-hidden rounded-card bg-linear-to-b from-sky to-tint ${className}`}>
      <Drawing viewBox="0 0 298 180" className={`block w-full ${styles.map}`} style={states}>
        <path d={`M0 ${GROUND}h298v40H0z`} fill="var(--color-white)" fillOpacity=".7" />
        <path d={`M0 ${GROUND}h298`} stroke="var(--d-soft)" />
        <g strokeWidth="1" stroke="var(--d-soft)">
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const y = GROUND + r * 13;
              const [a, b] = [118 - r * 7, 118 - (r + 1) * 7];
              const [wa, wb] = [14 + r * 3.5, 14 + (r + 1) * 3.5];
              const clean = paving * 12 > r * 4 + c + 0.5;
              return <path key={`${r}${c}`} className={styles.paving} d={`M${a + c * wa} ${y}h${wa}L${b + (c + 1) * wb} ${y + 13}h${-wb}z`} fill={clean ? "var(--d-glass)" : "var(--d-dull)"} />;
            }),
          )}
        </g>
        <House x={112} y={GROUND} scale={0.62} glass={share("windows") > 0.45} panel={(r, c) => (r * 4 + c < panels ? "glass" : "dull")} />
        <Tap x={284} y={GROUND} scale={0.8} />
        <Dock x={HOME.x} y={GROUND} scale={0.46} open={out} parked={!out} />
        {(Object.keys(AT) as AreaId[]).map((id) => (
          <path key={id} className={styles.hose} data-on={at === id ? "" : undefined} d={hosePath([HOME.x, GROUND - 18], hoseAt({ ...AT[id], scale: SCALE }), 26)} stroke="var(--d-water)" />
        ))}
        <g className={styles.drone} style={{ transform: `translate(${spot.x}px, ${spot.y}px)`, opacity: out ? 1 : 0 }}>
          <H1 scale={SCALE} spray={washing} reach={40} />
        </g>
      </Drawing>
    </div>
  );
}
