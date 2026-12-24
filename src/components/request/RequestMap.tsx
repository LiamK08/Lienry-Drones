import type { CSSProperties, ReactNode } from "react";
import type { AreaId, CleanDemo } from "@/components/request/RequestPanel";
import { requestPanel } from "@/content/homes";
import { Drawing, Drone, House, Trailer, hoseAt, hosePath, reelAt, TRAILER_AT } from "@/components/drawings/kit";
import styles from "./RequestPanel.module.css";

const SCALE = 0.27;
/** Clean and dull a step further apart than the kit draws them: here the difference is the news. */
const states = { "--d-glass": "var(--color-accent-on-dark)", "--d-dull": "color-mix(in srgb, var(--color-border-strong) 24%, var(--color-white))" } as CSSProperties;
/** Where the ground is, the house, and our trailer once we arrive: on the ground at its right, the reel to the house. */
const GROUND = 140;
const HOUSE = { x: 98, y: GROUND, scale: 0.58 } as const;
const TRAILER = { x: 237, y: GROUND, scale: 0.56 } as const;
const REEL = reelAt(TRAILER);
/** The drone on the ground beside the trailer, where it hovers as it lifts off, and on the trailer's frame. */
const DOWN = { x: 200, y: GROUND + 7 };
const UP = { x: 188, y: GROUND - 62 };
const RACK = { x: TRAILER.x + TRAILER_AT.rack[0] * TRAILER.scale, y: GROUND + (TRAILER_AT.rack[1] - 18.2) * TRAILER.scale };
/** Where the drone hangs over each area, facing it, and its hose: up from the reel to the roof, or down along the
 *  ground and up again to the doors and the driveway. */
const AT: Record<AreaId, { x: number; y: number; slack?: boolean }> = {
  driveway: { x: 176, y: GROUND - 5, slack: true },
  panels: { x: 112, y: GROUND - 109 },
  windows: { x: 122, y: GROUND - 26, slack: true },
};
const AREAS = Object.keys(AT) as AreaId[];

/** The hose from the reel to the drone at `spot`: taut to the roof, lying on the ground on its way to a low one. */
function hose(spot: { x: number; y: number; slack?: boolean }) {
  const to = hoseAt({ ...spot, scale: SCALE });
  if (!spot.slack) return hosePath(REEL, to, 44);
  const low = GROUND + 11;
  const bend = Math.min(20, (REEL[0] - to[0]) / 2);
  return `M${REEL[0]} ${REEL[1]}C${REEL[0]} ${low} ${REEL[0]} ${low} ${REEL[0] - bend} ${low}H${to[0] + bend}C${to[0]} ${low} ${to[0]} ${low} ${to[0]} ${to[1]}`;
}

/**
 * The property as the request draws it: the house, our trailer once we arrive, and the drone at whichever area is
 * being washed, its hose running from the trailer's reel. Each area turns from dull to clean as its own bar fills; at
 * the end the drone goes back on the trailer and the map gives way to what we send (SentView). Decorative: the rows
 * below say all of it.
 */
export function RequestMap({ demo, className = "" }: { demo: CleanDemo; className?: string }) {
  const stage = demo.phase === "running" ? demo.step : demo.phase;
  const washing = stage === "washing";
  const at = washing ? demo.chosen[demo.active] : undefined;
  const share = (id: AreaId) => {
    const i = demo.chosen.indexOf(id);
    if (i < 0 || demo.phase === "choose") return 0;
    return demo.phase === "done" || i < demo.active ? 1 : i === demo.active && washing ? demo.progress / 100 : 0;
  };
  const paving = share("driveway");
  const panels = Math.round(share("panels") * 8);
  const spot = at ? AT[at] : stage === "arriving" || washing ? UP : DOWN;
  const px = (n: number) => `${n.toFixed(2)}px`;
  return (
    <div className={`overflow-hidden rounded-card bg-linear-to-b from-sky to-tint ${styles.map} ${className}`} data-stage={stage}>
      <Drawing viewBox="0 0 298 180" className="block w-full" style={states}>
        <path d={`M0 ${GROUND}h298v40H0z`} fill="var(--color-white)" fillOpacity=".7" />
        <path d={`M0 ${GROUND}h298`} stroke="var(--d-soft)" />
        <g strokeWidth="1" stroke="var(--d-soft)">
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const y = GROUND + r * 13;
              const [a, b] = [102 - r * 7, 102 - (r + 1) * 7];
              const [wa, wb] = [13.5 + r * 3.5, 13.5 + (r + 1) * 3.5];
              const clean = paving * 12 > r * 4 + c + 0.5;
              return <path key={`${r}${c}`} className={styles.paving} d={`M${a + c * wa} ${y}h${wa}L${b + (c + 1) * wb} ${y + 13}h${-wb}z`} fill={clean ? "var(--d-glass)" : "var(--d-dull)"} />;
            }),
          )}
        </g>
        <House {...HOUSE} glass={share("windows") > 0.45} panel={(r, c) => (r * 4 + c < panels ? "glass" : "dull")} />
        <g className={styles.trailer}>
          <Trailer {...TRAILER} load="out" />
          <Drone className={styles.packed} {...RACK} scale={0.3 * TRAILER.scale} lance={false} />
        </g>
        <path className={styles.hose} data-on={stage === "arriving" ? "" : undefined} data-lift="" d={hosePath(REEL, hoseAt({ ...UP, scale: SCALE }), 12)} stroke="var(--d-water)" />
        {AREAS.map((id) => (
          <path key={id} className={styles.hose} data-on={at === id ? "" : undefined} d={hose(AT[id])} stroke="var(--d-water)" />
        ))}
        <g className={styles.drone} style={{ transform: `translate(${px(spot.x)}, ${px(spot.y)})` }}>
          <Drone scale={SCALE} spray={washing} reach={40} />
        </g>
      </Drawing>
    </div>
  );
}

/* ------------------------------------------------------------- what we send */

/** The ground a still stands on: past its own edges, so it meets the tile's at any shape. */
const floor = <path d="M-200 52h500" stroke="var(--d-soft)" />;

/** The three stills, 96 by 60, each area washed. */
const stills: Record<AreaId, ReactNode> = {
  driveway: (
    <>
      <path d="M-200 26h500" stroke="var(--d-soft)" />
      <path d="M22 26V4h52v22" fill="var(--d-face)" stroke="var(--d-line)" />
      <path d="M41 26V9h14v17" fill="var(--d-glass)" stroke="var(--d-line)" strokeWidth="1" />
      <path d="M36 26h24l32 80H4z" fill="var(--d-glass)" stroke="var(--d-line)" />
      <path d="M32 36h32M27 48h42M22 62h52M48 26v10M42 36 40 48M54 36l2 12M48 48v14M37 62l-3 14M59 62l3 14" stroke="var(--color-white)" strokeWidth="1" />
    </>
  ),
  panels: (
    <>
      <path d="M-31 120 14 12h84L53 120" fill="var(--d-face)" stroke="var(--d-line)" />
      {[0, 1].map((r) => [0, 1, 2].map((c) => <path key={`${r}${c}`} d={`M${25 + c * 21 - r * 7.6} ${18 + r * 18}h19l-7 16.500h-19z`} fill="var(--d-glass)" stroke="var(--d-line)" strokeWidth="1" />))}
      <path d="M27 32l9-12M60 50l10-13M66 50l5-6.500" stroke="var(--color-white)" />
    </>
  ),
  windows: (
    <>
      {floor}
      <path d="M12 8h72v36H12z" fill="var(--d-glass)" stroke="var(--d-line)" />
      <path d="M36 8v36M60 8v36M12 20h72" stroke="var(--d-line)" strokeWidth="1" />
      <path d="M8 44h80" stroke="var(--d-line)" strokeWidth="2.5" />
      <path d="M17 39l9-14M22 39l5-8M65 39l9-14M70 39l5-8" stroke="var(--color-white)" />
    </>
  ),
};

/** The clip's frame: the drone washing a house's windows. */
function ClipFrame() {
  return (
    <>
      {floor}
      <path d="M4 52V29L33 6l29 23v23z" fill="var(--d-face)" stroke="var(--d-line)" />
      <path d="M-4 33 33 4l37 29" stroke="var(--d-line)" strokeWidth="2" />
      <path d="M13 31h40v21H13z" fill="var(--d-glass)" stroke="var(--d-line)" />
      <path d="M26 31v21M40 31v21" stroke="var(--d-line)" strokeWidth="1" />
      <Drone x={142} y={29} scale={0.27} spray reach={90} />
    </>
  );
}

/** One of them: a still over its caption, or the clip with its label on the picture. */
function Tile({ label, area, i, className = "", children }: { label: string; area?: string; i: number; className?: string; children: ReactNode }) {
  return (
    <li className={`relative flex flex-col overflow-hidden rounded-hard bg-white ${styles.tile} ${className}`} style={{ "--i": i } as CSSProperties}>
      <div className="relative min-h-0 flex-1 overflow-hidden bg-linear-to-b from-sky to-white">{children}</div>
      <p className={`px-1.5 text-caption leading-[1.4] text-ink ${area ? "pb-0.5" : "absolute bottom-1 left-1 rounded-hard bg-white"}`}>
        {label}
        {area ? <span className="sr-only">, {area}</span> : null}
      </p>
    </li>
  );
}

/**
 * What the visitor gets, over the map's own box so the panel never changes size: a small drawn still of each area
 * that was washed, and one clip with a play mark (a picture of a clip, so not a button), arriving one after another.
 */
export function SentView({ areas }: { areas: readonly AreaId[] }) {
  const { sent } = requestPanel;
  const name = (id: AreaId) => requestPanel.areas.find((a) => a.id === id)?.name;
  const one = areas.length === 1;
  return (
    <div className={`absolute inset-0 flex flex-col overflow-hidden rounded-card bg-tint p-2.5 ${styles.sent}`}>
      <p className="text-caption font-medium text-ink">{sent.title}</p>
      <ul className="mt-1.5 grid min-h-0 flex-1 gap-1.5" style={{ gridTemplateColumns: `repeat(${one ? 2 : areas.length}, minmax(0, 1fr))`, gridAutoRows: "minmax(0, 1fr)" }}>
        {areas.map((id, i) => (
          <Tile key={id} label={sent.photo} area={name(id)} i={i}>
            <Drawing viewBox="0 0 96 60" className="absolute inset-0 h-full w-full overflow-visible" style={states}>
              {stills[id]}
            </Drawing>
          </Tile>
        ))}
        <Tile label={sent.video} i={areas.length} className={one ? "" : "col-span-full"}>
          <Drawing rest viewBox="0 0 170 60" className="absolute inset-0 h-full w-full overflow-visible" style={states}>
            <ClipFrame />
          </Drawing>
          <svg aria-hidden="true" viewBox="0 0 32 32" className="absolute left-1/2 top-1/2 size-9 -translate-x-1/2 -translate-y-1/2">
            <circle cx="16" cy="16" r="16" fill="var(--color-accent)" />
            <path d="M12.5 10v12l10-6z" fill="var(--color-white)" stroke="var(--color-white)" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </Tile>
      </ul>
    </div>
  );
}
