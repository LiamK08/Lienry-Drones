import * as t from "./tower";

export const TOWER_BOX = `0 0 ${t.TOWER.width} ${t.TOWER.height}`;
const layer = "absolute inset-0 size-full overflow-visible";

/** The tower's larger paths, written once for the page; every picture of the building draws them with `use`. */
export function TowerDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        <path id="dt-fine" d={t.POINTS.fine} />
        <path id="dt-bright" d={t.POINTS.bright} />
        <path id="dt-edge" d={t.EDGE_POINTS} />
        <path id="dt-stray" d={t.STRAY_POINTS} />
        <path id="dt-mull-n" d={t.MULLIONS.N} />
        <path id="dt-mull-e" d={t.MULLIONS.E} />
        <path id="dt-slab-n" d={t.SLABS.N + t.PARAPET.N} />
        <path id="dt-slab-e" d={t.SLABS.E + t.PARAPET.E} />
        <path id="dt-light" d={t.BRIGHT_PANES} />
        <path id="dt-dark" d={t.DARK_PANES} />
      </defs>
    </svg>
  );
}

/** The scan as a cloud of points: where the building stands before the model does. */
export function Cloud({ dense = false }: { dense?: boolean }) {
  return (
    <svg viewBox={TOWER_BOX} fill="none" stroke="var(--color-white)" strokeLinecap="round" className={layer}>
      <use href="#dt-fine" strokeOpacity={dense ? 0.95 : 0.7} strokeWidth="1.7" />
      <use href="#dt-bright" strokeOpacity={dense ? 1 : 0.95} strokeWidth="2.4" />
      <use href="#dt-edge" strokeOpacity={dense ? 1 : 0.9} strokeWidth="1.9" />
      <use href="#dt-stray" strokeOpacity={dense ? 0.8 : 0.45} strokeWidth="1.4" />
    </svg>
  );
}

const glass = {
  // On the accent: bright glass, white slabs.
  model: { n: ["white", "sky", "accent-on-dark", "water"], e: ["water", "accent-on-night", "accent-hover"], slabE: "accent-on-dark", line: 0.55 },
  // On a pale ground, waiting to be lit zone by zone: paler glass, so the zone that is lit is the only strong thing.
  plan: { n: ["white", "tint", "sky", "sky"], e: ["accent-on-dark", "accent-on-dark", "water"], slabE: "tint", line: 0.7 },
} as const;

/** The model: glass faces under their slabs and mullions, the roof glazing, and the debris the scan shaded. */
export function Model({ look }: { look: keyof typeof glass }) {
  const g = glass[look];
  const id = `dt-${look}`;
  return (
    <svg viewBox={TOWER_BOX} fill="none" strokeLinejoin="round" className={layer}>
      <defs>
        <linearGradient id={`${id}-n`} x1="0" y1="0" x2="0.55" y2="1">
          {g.n.map((c, i) => (
            <stop key={i} offset={[0, 0.35, 0.72, 1][i]} stopColor={`var(--color-${c})`} />
          ))}
        </linearGradient>
        <linearGradient id={`${id}-e`} x1="0" y1="0" x2="0.3" y2="1">
          {g.e.map((c, i) => (
            <stop key={i} offset={i / 2} stopColor={`var(--color-${c})`} />
          ))}
        </linearGradient>
      </defs>
      <path d={t.ROOF_TOP} fill="var(--color-white)" />
      <path d={t.ROOF_WELL} fill="var(--color-tint)" />
      <path d={t.LANTERN_N} fill="var(--color-accent-on-dark)" />
      <path d={t.LANTERN_E} fill="var(--color-accent-on-night)" />
      <path d={t.LANTERN_TOP} fill="var(--color-water)" />
      <path d={t.NORTH} fill={`url(#${id}-n)`} />
      <path d={t.EAST} fill={`url(#${id}-e)`} />
      <use href="#dt-light" fill="var(--color-white)" fillOpacity="0.34" />
      <use href="#dt-dark" fill="var(--color-accent)" fillOpacity="0.16" />
      {look === "model" ? (
        <>
          <path d={t.OUTLINE} stroke="var(--color-white)" strokeWidth="2.4" />
          <path d={t.DEBRIS.light} fill="var(--color-debris-on-dark)" fillOpacity="0.6" />
          <path d={t.DEBRIS.deep} fill="var(--color-debris)" fillOpacity="0.92" />
        </>
      ) : null}
      <Lines slabE={g.slabE} side={g.line} />
    </svg>
  );
}

/** The slabs, the mullions and the roof's edge, over whatever fills the glass. */
export function Lines({ slabE, side }: { slabE: string; side: number }) {
  return (
    <>
      <path d={t.LANTERN_TOP + t.LANTERN_BARS} stroke="var(--color-white)" strokeWidth="0.9" />
      <use href="#dt-mull-n" stroke="var(--color-white)" strokeWidth="0.9" />
      <use href="#dt-mull-e" stroke="var(--color-white)" strokeOpacity={side} strokeWidth="0.8" />
      <use href="#dt-slab-n" fill="var(--color-white)" />
      <use href="#dt-slab-e" fill={`var(--color-${slabE})`} />
      <path d={t.CORNER} stroke="var(--color-white)" strokeWidth="1.4" />
      <path d={t.RIDGE} stroke="var(--color-white)" strokeWidth="1.2" />
    </>
  );
}

/** The ground's plan grid and the shadow the building throws on it. */
export function GroundPlan({ grid, shade = 0.22 }: { grid: string; shade?: number }) {
  return (
    <>
      <svg viewBox={TOWER_BOX} fill="none" className={layer}>
        <path d={t.GROUND} stroke={grid} strokeWidth="1" />
      </svg>
      <svg viewBox={TOWER_BOX} fill="none" className={layer} style={{ opacity: shade, filter: "blur(7px)" }}>
        <path d={t.SHADOW} fill="var(--color-night)" />
      </svg>
    </>
  );
}
