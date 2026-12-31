"use client";

import type { CSSProperties } from "react";
import { Drawing, Drone, Trailer } from "@/components/drawings/kit";
import { FACE, GROUND, LIMIT, MAX, PARAPET, RULER, STILL, STOREY, TRAILER, UNIT, VIEW, sceneAt, yAt, type Attrs, type Part } from "./heightScene";
import s from "./HeightTower.module.css";

// The height tool's drawing, rendered on the server: a night skyline, and the one tower the visitor sets. Every
// part that moves carries `data-p`; HeightTool rewrites its attributes a frame at a time (heightScene.ts).

const { l, c, s: far, fall } = FACE;
const FLOORS = Math.ceil(MAX / STOREY);
const FLOOR = STOREY * UNIT;
const r1 = (v: number) => Math.round(v * 10) / 10;

/** The same "random" numbers on every render, so the drawing never changes between two builds. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
}

// The front: eight bays a floor, the ground floor a glazed lobby. The side: four bays running away.
const BAYS = 8;
const bay = (c - l - 14) / BAYS;
const paneAt = (f: number, b: number, w = bay - 3.4) => `M${r1(l + 8.7 + b * bay)} ${r1(GROUND - (f + 1) * FLOOR + 3.4)}h${r1(w)}v${r1(FLOOR - 5.6)}h${r1(-w)}z`;
const sideX = (t: number) => c + (far - c) * t;
const sideY = (y: number, t: number) => r1(GROUND - (GROUND - y) * (1 - fall * t));
const SIDE_BAYS = [0.07, 0.33, 0.56, 0.77, 0.96];
function sidePane(f: number, b: number) {
  const a = SIDE_BAYS[b];
  const z = SIDE_BAYS[b + 1] - 0.035;
  const top = GROUND - (f + 1) * FLOOR + 3.4;
  const foot = top + FLOOR - 5.6;
  return `M${r1(sideX(a))} ${sideY(top, a)}L${r1(sideX(z))} ${sideY(top, z)}V${sideY(foot, z)}L${r1(sideX(a))} ${sideY(foot, a)}z`;
}

const art = (() => {
  const rnd = seeded(7);
  let panes = "";
  let side = "";
  let slabs = "";
  let sideSlabs = "";
  let dust = "";
  let lit = "";
  let sideLit = "";
  for (let f = 0; f < FLOORS; f++) {
    const y = GROUND - f * FLOOR;
    if (f) {
      slabs += `M${l} ${r1(y)}H${c}`;
      sideSlabs += `M${c} ${r1(y)}L${far} ${sideY(y, 1)}`;
    }
    for (let b = 0; b < BAYS; b++) {
      panes += paneAt(f, b);
      if (f && rnd() < 0.13) lit += paneAt(f, b);
      const x = l + 8.7 + b * bay;
      for (let k = 0; k < 4; k++) dust += `M${r1(x + 2 + rnd() * (bay - 8))} ${r1(y - FLOOR + 5 + rnd() * 4)}v${r1(3 + rnd() * 10)}`;
    }
    for (let b = 0; b < 4; b++) {
      side += sidePane(f, b);
      if (f && rnd() < 0.1) sideLit += sidePane(f, b);
    }
  }
  return { panes, side, slabs, sideSlabs, dust, lit, sideLit };
})();

type Block = { body: string; edge: string; windows: string };

/** One depth of the skyline: buildings side by side from `from` to `to`, some stepped, some with a mast. The
 *  ones under the copy's column (x below -20 at desktop) stay low and dark, so the words keep their ground. */
function skyline(seed: number, from: number, to: number, low: number, high: number, width: number, lit: number): Block {
  const rnd = seeded(seed);
  let body = "";
  let edge = "";
  let windows = "";
  for (let x = from; x < to; ) {
    const w = width * (0.6 + rnd() * 0.9);
    const quiet = x > -560 && x + w < -10;
    const h = (low + (high - low) * rnd() ** 1.5) * (quiet ? 0.5 : 1);
    const top = GROUND - h;
    const step = rnd() < 0.4 ? w * (0.16 + rnd() * 0.14) : 0;
    const rise = step ? 12 + rnd() * 26 : 0;
    const shape = `M${r1(x)} ${GROUND + 40}V${r1(top)}${step ? `H${r1(x + step)}V${r1(top - rise)}H${r1(x + w - step)}V${r1(top)}` : ""}H${r1(x + w)}V${GROUND + 40}`;
    body += `${shape}Z`;
    edge += shape;
    if (rnd() < 0.3 && h > 110) edge += `M${r1(x + w * 0.5)} ${r1(top - rise)}v${r1(-12 - rnd() * 22)}`;
    const cols = Math.floor((w - 10) / 9);
    for (let row = 0; row < Math.floor((h - 14) / 12); row++)
      for (let col = 0; col < cols; col++) if (rnd() < (quiet ? 0 : lit)) windows += `M${r1(x + 7 + col * 9)} ${r1(top + 10 + row * 12)}h4v5h-4z`;
    x += w + (rnd() < 0.3 ? 4 + rnd() * 22 : 0);
  }
  return { body, edge, windows };
}

const farSky = skyline(21, -1300, 1500, 110, 400, 46, 0.04);
const midSky = skyline(4, -1300, 1500, 60, 260, 70, 0.1);
const nearSky = skyline(38, -1300, 1500, 30, 104, 104, 0.12);

// The street opposite, standing in the washed glass.
const REFLECTED = "M30 760V560h34v-46h40v78h30V432l22-16 22 16v96h26v60h30v-92h36v264z";

const svgProps = { viewBox: `0 0 ${VIEW.w} ${VIEW.h}`, className: s.svg } as const;

function Depth({ block, name, drift }: { block: Block; name: string; drift: number }) {
  return (
    <g className={s.depth} style={{ "--drift": `${drift}px` } as CSSProperties}>
      <path d={block.body} fill={`url(#ht-${name})`} stroke="none" />
      <path d={block.edge} className={s[`${name}Edge`]} strokeWidth="1" />
      <path d={block.windows} className={s[`${name}Lit`]} stroke="none" />
    </g>
  );
}

/** Behind the tower: three depths of the city, standing in the light that comes up from the horizon. */
export function HeightSkyline() {
  const stops = { far: ["farTop", "farFoot"], mid: ["midTop", "midFoot"], near: ["nearTop", "nearFoot"] } as const;
  return (
    <Drawing ground="night" {...svgProps}>
      <defs>
        <radialGradient id="ht-dusk">
          <stop offset="0" className={s.duskA} />
          <stop offset=".34" className={s.duskB} />
          <stop offset=".68" className={s.duskC} />
          <stop offset="1" className={s.duskD} />
        </radialGradient>
        <clipPath id="ht-land"><path d={`M-1300 0H1700V${GROUND}H-1300z`} /></clipPath>
        {(["far", "mid", "near"] as const).map((k) => (
          <linearGradient key={k} id={`ht-${k}`} gradientUnits="userSpaceOnUse" x1="0" y1={GROUND - 360} x2="0" y2={GROUND}>
            <stop offset="0" className={s[stops[k][0]]} />
            <stop offset="1" className={s[stops[k][1]]} />
          </linearGradient>
        ))}
      </defs>
      <g clipPath="url(#ht-land)">
        <ellipse cx="250" cy="690" rx="900" ry="650" fill="url(#ht-dusk)" stroke="none" />
        <Depth block={farSky} name="far" drift={30} />
        <Depth block={midSky} name="mid" drift={16} />
        <Depth block={nearSky} name="near" drift={6} />
      </g>
    </Drawing>
  );
}

/** The block, our trailer in front of it, the hose and the drone. */
export function HeightDrawing() {
  const f = sceneAt(STILL);
  const p = (name: Part) => ({ "data-p": name, ...(f[name] as Attrs) });
  const line = yAt(LIMIT);
  return (
    <Drawing ground="night" {...svgProps} data-drawing="">
      <defs>
        <clipPath id="ht-base"><path {...p("base")} /></clipPath>
        <clipPath id="ht-past"><path {...p("past")} /></clipPath>
        <clipPath id="ht-washed"><path {...p("washed")} /></clipPath>
        <clipPath id="ht-panes"><path d={art.panes} /></clipPath>
        <clipPath id="ht-runs"><path {...p("runsIn")} /></clipPath>
        <linearGradient id="ht-body" gradientUnits="userSpaceOnUse" x1={l} y1="0" x2={c} y2="0">
          <stop offset="0" className={s.bodyA} />
          <stop offset="1" className={s.bodyB} />
        </linearGradient>
        <linearGradient id="ht-side" gradientUnits="userSpaceOnUse" x1="0" y1="110" x2="0" y2={GROUND}>
          <stop offset="0" className={s.sideA} />
          <stop offset="1" className={s.sideB} />
        </linearGradient>
        <linearGradient id="ht-glass" gradientUnits="userSpaceOnUse" x1={l} y1="110" x2={c} y2={GROUND}>
          <stop offset="0" className={s.glassA} />
          <stop offset=".5" className={s.glassB} />
          <stop offset="1" className={s.glassC} />
        </linearGradient>
        <linearGradient id="ht-sheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--color-white)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--color-white)" stopOpacity=".62" />
        </linearGradient>
        <linearGradient id="ht-run" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="96">
          <stop offset="0" className={s.runA} />
          <stop offset="1" className={s.runB} />
        </linearGradient>
        <linearGradient id="ht-fan" gradientUnits="userSpaceOnUse" x1="-108" y1="0" x2="-176" y2="0">
          <stop offset="0" stopColor="var(--color-white)" stopOpacity=".7" />
          <stop offset="1" stopColor="var(--color-white)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ht-limit" gradientUnits="userSpaceOnUse" x1="-60" y1="0" x2="60" y2="0">
          <stop offset="0" stopColor="var(--color-white)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--color-white)" />
        </linearGradient>
        <linearGradient id="ht-street" gradientUnits="userSpaceOnUse" x1="0" y1={GROUND} x2="0" y2={VIEW.h}>
          <stop offset="0" className={s.streetA} />
          <stop offset="1" className={s.streetB} />
        </linearGradient>
        <radialGradient id="ht-light">
          <stop offset="0" stopColor="var(--color-white)" stopOpacity=".5" />
          <stop offset=".3" className={s.lightB} />
          <stop offset="1" className={s.lightC} />
        </radialGradient>
        <radialGradient id="ht-shade">
          <stop offset="0" stopColor="var(--color-night)" stopOpacity=".62" />
          <stop offset="1" stopColor="var(--color-night)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ht-splash">
          <stop offset="0" stopColor="var(--color-white)" stopOpacity=".85" />
          <stop offset=".45" stopColor="var(--color-white)" stopOpacity=".24" />
          <stop offset="1" stopColor="var(--color-white)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* The street: the tower's light on wet paving, under one ground line. */}
      <path d={`M-1300 ${GROUND}H1700V${VIEW.h}H-1300z`} className={s.street} stroke="none" />
      <path d={`M${l - 14} ${GROUND + 1}H${far + 14}L${far + 64} ${VIEW.h}H${l - 64}Z`} fill="url(#ht-street)" stroke="none" />
      <path d={`M${l + 88} ${GROUND}h64l20 ${VIEW.h - GROUND}h-104z`} fill="url(#ht-street)" stroke="none" />
      <path d={`M-1300 ${GROUND}H1700`} className={s.ground} />

      {/* The building the design covers. */}
      <g clipPath="url(#ht-base)">
        <path d={`M${l} 0H${c}V${GROUND}H${l}z`} fill="url(#ht-body)" stroke="none" />
        <path d={`M${c} 0H${far}V${GROUND}H${c}z`} fill="url(#ht-side)" stroke="none" />
        <path d={art.side} className={s.sidePane} stroke="none" />
        <path d={art.sideLit} className={s.sideLit} stroke="none" />
        <path d={art.sideSlabs} className={s.sideSlab} strokeWidth="1" />
        <path d={art.panes} className={s.dull} stroke="none" />
        <path d={art.lit} className={s.lit} stroke="none" />
        <path d={art.dust} className={s.dust} strokeWidth="1" />
        <g {...p("clean")}>
          <g clipPath="url(#ht-washed)">
            <path d={art.panes} fill="url(#ht-glass)" stroke="none" />
            <path d={art.lit} className={s.litClean} stroke="none" />
            <g clipPath="url(#ht-panes)" stroke="none">
              <path d={REFLECTED} className={s.reflected} />
              <path d="M30 330 270 160v70L30 400zM30 432 270 262v18L30 450zM30 700 270 530v96L30 796z" fill="var(--color-white)" fillOpacity=".15" />
              <g {...p("glint")}>
                <path d={`M0 0h70L-260 700h-70zM92 0h16L-222 700h-16z`} fill="var(--color-white)" fillOpacity=".5" />
              </g>
              <g {...p("sheen")}>
                <path d={`M${l}-58H${c}V0H${l}z`} fill="url(#ht-sheen)" />
              </g>
            </g>
          </g>
          <path d={art.slabs} className={s.slab} strokeWidth="1" />
        </g>
        <g {...p("runs")}>
          <g clipPath="url(#ht-runs)">
            <path
              {...p("drops")}
              d={[37, 52, 61, 79, 88, 103, 121, 129, 146, 163, 172, 190, 199, 214, 231, 243, 258].map((x, i) => `M${x} ${-((i * 29) % 46)}v${70 + ((i * 37) % 70)}`).join("")}
              stroke="url(#ht-run)"
              strokeDasharray="17 6 5 18"
              strokeWidth="1.5"
            />
          </g>
        </g>
        <path {...p("shade")} d="M0-62a62 62 0 1 1 0 124 62 62 0 1 1 0-124" fill="url(#ht-shade)" stroke="none" />
        <path {...p("light")} d="M0-96a96 96 0 1 1 0 192 96 96 0 1 1 0-192" fill="url(#ht-light)" stroke="none" />
        {/* The lobby: lit from inside, a canopy over its doors. */}
        <path d={`M${l + 88} ${GROUND}v-21h64v21z`} className={s.lobby} stroke="none" />
        <path d={`M${l + 104} ${GROUND}v-21M${l + 120} ${GROUND}v-21M${l + 136} ${GROUND}v-21`} className={s.doors} strokeWidth="1" />
        <path d={`M${l + 80} ${GROUND - 23}h80`} stroke="var(--d-line)" strokeWidth="2.5" />
      </g>

      {/* What stands past the limit: an outline in amber, never washed. */}
      <g className={s.past}>
        <g clipPath="url(#ht-past)">
          <path d={`M${l} 0H${far}V${line}H${l}z`} className={s.pastBody} stroke="none" />
          <path d={`${art.panes}${art.side}`} className={s.pastPane} strokeWidth="1" />
        </g>
        <path {...p("pastEdge")} className={s.pastEdge} />
      </g>

      <path {...p("edge")} stroke="var(--d-line)" />
      <path {...p("corner")} stroke="var(--d-line)" />
      <g className={s.roof}>
        <path {...p("capSide")} className={s.capSide} stroke="var(--d-line)" />
        <g {...p("cap")}>
          <path d={`M${l - 3}-1H${c + 3}v${PARAPET + 1}H${l - 3}z`} className={s.cap} stroke="var(--d-line)" />
        </g>
      </g>

      {/* The measure: the line the design is drawn to, the ruler, and the height set on it. */}
      <path d={`M-60 ${line}H60`} stroke="url(#ht-limit)" className={s.limit} />
      <path d={`M60 ${line}H1700`} className={s.limit} />
      <path d={Array.from({ length: MAX / 5 + 1 }, (_, i) => `M${RULER} ${r1(yAt(i * 5))}h${i % 2 ? 6 : 12}`).join("")} className={s.tick} />
      <path d={`M${RULER} ${GROUND}V${yAt(MAX)}`} className={s.tick} />
      <path {...p("measure")} className={s.measure} />
      <path {...p("measurePast")} className={s.measurePast} />
      <g {...p("level")} className={s.level}>
        <path d={`M${c + 8} 0H${RULER}`} strokeDasharray="2 6" />
      </g>

      <Trailer {...TRAILER} load="out" />
      <path {...p("hoseCase")} className={s.hoseCase} />
      <path {...p("hose")} className={s.hose} />
      <path {...p("hoseWater")} className={s.hoseWater} strokeDasharray="9 17" />
      <g {...p("drone")}>
        <g {...p("spray")} stroke="none">
          <path d="M-110 27-176 8v46L-110 35z" fill="url(#ht-fan)" />
          <path d="M-112 29l-50-15M-113 31h-54M-112 33l-50 16" className={s.jets} />
        </g>
        <Drone />
      </g>
      <path {...p("splash")} d="M0-30a30 30 0 1 1 0 60 30 30 0 1 1 0-60" fill="url(#ht-splash)" stroke="none" />
    </Drawing>
  );
}
