import type { CSSProperties } from "react";
import s from "./Towers.module.css";

export type Tower = {
  /** Its height, as a share of the skyline's. */
  h: number;
  /** Its height below 768, where the large skyline has a scale of its own. */
  hp?: number;
  /** Glass stands in the outline (default), or the outline stands alone. */
  solid?: boolean;
  /** The year being read. */
  on?: boolean;
  /** Years six to ten, a step deeper. */
  late?: boolean;
  tone?: "white" | "deep";
  /** The first part of the height, in the deeper glass: what stands above it is the increase. */
  base?: number;
  /** A sketch of a taller tower behind this one: its height, and below 768. */
  ghost?: readonly [number, number];
  /** An outline of something the sum has no field for. */
  dashed?: boolean;
};

function Faces({ wash = false }: { wash?: boolean }) {
  return (
    <>
      <span className={s.side} />
      <span className={s.roof} />
      <span className={s.front}>{wash ? <span className={s.wash} /> : null}</span>
    </>
  );
}

/**
 * The calculator's bars: a row of small glass towers, drawn in the server's HTML and moved by CSS alone. Every one
 * stands on the same ground at its true share of the same height, so the skyline is a bar chart with a zero.
 * Decoration to assistive technology: the figures are read beside it.
 */
export function Towers({
  towers,
  size = "large",
  ground = "night",
  height,
  empty = false,
  ghost = false,
  live = false,
  beat = 0,
  className = "",
}: {
  towers: readonly Tower[];
  size?: "large" | "small" | "mini";
  ground?: "night" | "light" | "accent";
  /** The skyline's height, a CSS length (or set --sky-h on a parent). */
  height?: string;
  /** Outlines only: the glass waits under the ground. */
  empty?: boolean;
  ghost?: boolean;
  /** Following a drag: no stagger, and no wait. */
  live?: boolean;
  /** Turns between 1 and 2 to wash the towers again; 0 for never. */
  beat?: 0 | 1 | 2;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`${s.sky} ${className}`}
      data-size={size}
      data-ground={ground}
      data-empty={empty ? "" : undefined}
      data-ghost={ghost ? "" : undefined}
      data-live={live ? "" : undefined}
      data-beat={beat || undefined}
      style={height ? ({ "--sky-h": height } as CSSProperties) : undefined}
    >
      {towers.map((t, i) => (
        <span
          key={i}
          className={s.tower}
          data-late={t.late ? "" : undefined}
          data-tone={t.tone}
          data-on={t.on ? "" : undefined}
          style={{ "--i": i, "--h": t.h.toFixed(4), "--hp": (t.hp ?? t.h).toFixed(4), "--b": t.base?.toFixed(4) } as CSSProperties}
        >
          <span className={s.lot}>
            {t.ghost ? (
              <span className={`${s.mass} ${s.frame} ${s.ghost}`} data-dashed="" style={{ "--g": t.ghost[0].toFixed(4), "--gp": t.ghost[1].toFixed(4) } as CSSProperties}>
                <Faces />
              </span>
            ) : null}
            <span className={`${s.mass} ${s.frame}`} data-dashed={t.dashed ? "" : undefined}>
              <Faces />
            </span>
            {t.solid === false ? null : (
              <span className={`${s.mass} ${s.solid}`}>
                <Faces wash={beat > 0} />
              </span>
            )}
            {t.base ? (
              <span className={`${s.mass} ${s.base}`}>
                <span className={s.side} />
                <span className={s.front} />
              </span>
            ) : null}
          </span>
          {size === "large" ? <span className={s.glow} /> : null}
        </span>
      ))}
    </span>
  );
}
