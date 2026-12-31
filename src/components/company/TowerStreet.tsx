"use client";

import { Drawing, Drone, DRONE_AT, Trailer } from "@/components/drawings/kit";
import { createStreet, drawn, edges, type Words } from "./canyon";
import s from "./PaneTowers.module.css";

/** The trailers, the hoses and the drones, placed by TowerWash on every frame. */
export function Drones() {
  const [nx, ny] = DRONE_AT.nozzle;
  return (
    <Drawing ground="night" className="absolute inset-0 size-full overflow-visible">
      <defs>
        <radialGradient id="towers-mist">
          <stop offset="0" stopColor="var(--color-white)" stopOpacity=".75" />
          <stop offset=".45" stopColor="var(--color-accent-on-dark)" stopOpacity=".28" />
          <stop offset="1" stopColor="var(--color-accent-on-dark)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path data-part="edge" stroke="var(--color-accent-on-dark)" strokeOpacity=".8" />
      <path data-part="edge" stroke="var(--color-accent-on-dark)" strokeOpacity=".5" strokeWidth="1.25" />
      <path data-part="edge" stroke="var(--color-accent-on-dark)" strokeOpacity=".4" strokeWidth="1" />
      {[0, 1].map((i) => (
        <g key={i} data-part="trailer">
          <Trailer facing={i ? "right" : "left"} load="out" />
        </g>
      ))}
      {[0, 1].map((i) => (
        <g key={i}>
          <path data-part="hose" stroke="var(--color-night)" strokeWidth="6" strokeOpacity=".7" />
          <path data-part="hose" stroke="var(--color-accent-on-dark)" strokeWidth="2.5" />
        </g>
      ))}
      {[0, 1].map((i) => (
        <g key={i} data-part="jet" opacity="0" className={s.jet}>
          <g transform={i ? "scale(-1 1)" : undefined}>
            <ellipse cx={nx - 62} cy={ny + 6} rx="58" ry="66" fill="url(#towers-mist)" />
            {[-0.42, -0.2, 0, 0.2, 0.42].map((k) => (
              <path key={k} d={`M${nx - 2} ${ny + k * 8}l-62 ${62 * k}`} stroke="var(--color-white)" strokeWidth="2" strokeOpacity={1 - Math.abs(k)} />
            ))}
          </g>
        </g>
      ))}
      {[0, 1].map((i) => (
        <g key={i} data-part="drone" className={s.drone}>
          <Drone facing={i ? "right" : "left"} />
        </g>
      ))}
    </Drawing>
  );
}

/** The street finished, as the server sends it, for a page without JavaScript. A client drawing: its lines are sent once, in the HTML. */
export function Finished({ w, h, words, className }: { w: number; h: number; words: Words; className: string }) {
  const street = createStreet(w, h, words);
  const id = `towers-glass-${w}`;
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMax slice" fill="none" className={`${s.drawn} ${className}`}>
      <defs>
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={street.eye[0]} cy={street.eye[1]} r={w * 0.52}>
          <stop offset=".2" stopColor="var(--color-water)" />
          <stop offset=".55" stopColor="var(--color-accent-on-night)" />
          <stop offset="1" stopColor="var(--color-accent)" />
        </radialGradient>
      </defs>
      {street.faces.map((f, i) => {
        const d = drawn(f);
        return (
          <g key={i}>
            <path d={d.outline} fill={`url(#${id})`} />
            <path d={d.seams} stroke="var(--color-night)" strokeWidth={d.gap.toFixed(1)} />
          </g>
        );
      })}
      <path d={edges(street, 1)} stroke="var(--color-accent-on-dark)" strokeWidth="1.5" strokeOpacity=".8" />
      <Drawing ground="night" className="overflow-visible">
        {street.trailers.map(([x, y], i) => (
          <Trailer key={i} x={x} y={y} scale={street.size} facing={i ? "right" : "left"} />
        ))}
      </Drawing>
    </svg>
  );
}
