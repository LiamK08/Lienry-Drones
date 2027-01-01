"use client";

import { useId, useRef, type CSSProperties, type ReactNode } from "react";
import { Drawing, Facade, Drone, Trailer, type Pane } from "@/components/drawings/kit";
import { type Answer, type Answers } from "./model";
import { useFlight } from "./useFlight";
import { BAY, DRONE, F, FLOORS, G, GAP, LOBBY, ROW, S, SUN, TRAILER, VIEW, X, hoseTo, panesPath } from "./plan";
import s from "./Building.module.css";

type State = Answer | "plot";

/** One part of the drawing and the answer it draws. Keyed by the answer, so changing it redraws the part. */
function Part({ id, state, asking = false, solid = false, className = "", children }: { id: string; state: State; asking?: boolean; solid?: boolean; className?: string; children: ReactNode }) {
  return (
    <g data-part={id} data-state={state} data-asking={asking ? "" : undefined} className={`${s.part} ${solid ? s.solid : ""} ${className}`}>
      <g key={state}>{children}</g>
    </g>
  );
}

// The floors over the 30 metre mark when the answer is No, and those in glass when it is only half of it.
const OVER = 3;
const HALF = 4;
const SPLIT = F.y + OVER * ROW;
/** Two faces of a block of floors, by its roof and its foot at the front. */
const front = (y: number, to: number) => `M${F.x} ${y}H${X}V${to}H${F.x}z`;
const side = (y: number, to: number) => `M${X} ${y}l${S.dx} ${S.dy}V${to + S.dy}L${X} ${to}z`;
const skew = `matrix(1 ${S.dy / S.dx} 0 1 ${X} ${F.y})`;
const doors = (() => {
  const h = G - LOBBY - 9;
  return [8, 62, 116].map((x) => `M${F.x + x} ${G}v${-h}h50v${h}`).join("") + `M${X - 87} ${G}v${-h}`;
})();

/** The gradients and the clips the scene shares. Every colour is one of the palette's. */
function Defs({ uid, glass }: { uid: string; glass: string }) {
  const stops = (list: readonly (readonly [number, string, number?])[]) => list.map(([o, c, a = 1]) => <stop key={o} offset={o} stopColor={c.startsWith("color-mix") ? c : `var(--color-${c})`} stopOpacity={a} />);
  const user = { gradientUnits: "userSpaceOnUse" } as const;
  return (
    <defs>
      <radialGradient id={`${uid}-sun`}>{stops([[0, "white", 0.7], [0.2, "sky", 0.36], [1, "accent-on-dark", 0]])}</radialGradient>
      <linearGradient id={`${uid}-ground`} {...user} x1="0" y1="0" x2={VIEW.w} y2="0">{stops([[0, "accent-hover"], [0.5, "accent"], [1, "water"]])}</linearGradient>
      <linearGradient id={`${uid}-shadow`} {...user} x1="190" y1={G} x2="130" y2="600">{stops([[0, "night", 0.5], [1, "night", 0]])}</linearGradient>
      <linearGradient id={`${uid}-front`} {...user} x1="0" y1={F.y} x2="0" y2={G}>{stops([[0, "accent-hover"], [1, "color-mix(in srgb, var(--color-accent-hover) 45%, var(--color-night))"]])}</linearGradient>
      <linearGradient id={`${uid}-side`} {...user} x1={X} y1="0" x2={X + S.dx} y2="0">{stops([[0, "accent-hover"], [1, "accent"]])}</linearGradient>
      <linearGradient id={`${uid}-glass`} {...user} x1={F.x} y1={F.y} x2={X} y2={LOBBY}>{stops([[0, "water"], [0.55, "accent-on-night"], [1, "water"]])}</linearGradient>
      <linearGradient id={`${uid}-glass-side`} {...user} x1="0" y1="0" x2={S.dx} y2={FLOORS * ROW}>{stops([[0, "accent-on-dark"], [0.6, "water"], [1, "accent-on-night"]])}</linearGradient>
      <linearGradient id={`${uid}-clean`} {...user} x1={F.x} y1={F.y} x2={X + S.dx} y2={LOBBY}>{stops([[0, "accent-on-dark"], [0.5, "sky"], [1, "white"]])}</linearGradient>
      <linearGradient id={`${uid}-spray`} {...user} x1="0" y1="0" x2="-96" y2="0">{stops([[0, "white", 0.85], [1, "white", 0]])}</linearGradient>
      <clipPath id={`${uid}-panes`}><path d={glass} /></clipPath>
      {/* Everything over the ground: the tower rises through it. */}
      <clipPath id={`${uid}-above`}><path d={`M-220-200H790V${G + S.dy}H${X + S.dx}L${X} ${G}H-220z`} /></clipPath>
    </defs>
  );
}

/** The city behind in two depths, the ground, and the low sun: always there, whatever the answers. */
function Backdrop({ url }: { url: (name: string) => string }) {
  return (
    <g stroke="none">
      {/* Drawn three times over, side by side: the strip a phone or a tablet shows is far wider than it is tall. */}
      {[-1010, 0, 1010].map((x) => (
        <g key={x} transform={x ? `translate(${x} 0)` : undefined}>
          <path d="M-220 492V376h40v-30h30v64h34v-92h22v-16h16v16h14v80h44v-40h26v66h38v-26h34v94zM296 492v-86h28v-50h38v72h22v-128h18v-22h10v22h20v92h30v-58h14v-14h26v14h10v84h34v-104h48v76h40v-32h60v134z" fill="var(--color-white)" fillOpacity=".08" />
          <path d="M-220 492v-52h62v-30h40v44h38v-66h34v52h52v-30h36v82zM330 492v-40h44v-54h30v38h48v-82h16v-10h14v10h12v60h52v-36h46v58h178v56z" fill="var(--color-white)" fillOpacity=".12" />
        </g>
      ))}
      <path d="M-1400 492H1900V760H-1400z" fill={url("ground")} />
      <path d="M-1400 492H1900" stroke="var(--color-white)" strokeOpacity=".35" strokeWidth="1" />
      <circle cx={SUN.x} cy={SUN.y} r="170" fill={url("sun")} />
      <circle cx={SUN.x} cy={SUN.y} r="17" fill="var(--color-white)" />
    </g>
  );
}

const paneStep = (r: number, c: number) => ({ "--r": r, "--c": c }) as CSSProperties;

/**
 * The visitor's building, drawing itself as they answer. It stands from the first paint as a faint plot, with
 * the part being asked about brighter; each answer then draws its own part (400 to 700ms, Building.module.css):
 * the building and its height line, our trailer in front of it, the hose and the water in it, the glass, the year round
 * the sun, the rope and seat that go, and the photos and film the drone goes up for. A Yes is solid, a Partly dashed in
 * the fit check's amber, a No leaves a soft outline. On the result (`work`) the drone washes the building from
 * the roof down, over and over, while `run` holds (useFlight). Decoration: the answers and the score are in the
 * console beside it, so assistive technology is not told twice.
 */
export function Building({ answers, asking, lit, work = false, run = true }: { answers: Answers; asking?: string; lit?: string; work?: boolean; run?: boolean }) {
  const uid = useId().replace(/[^\w-]/g, "");
  const url = (name: string) => `url(#${uid}-${name})`;
  const st = (id: string): State => answers[id] ?? "plot";
  const at = (id: string) => ({ id, state: st(id), asking: asking === id || lit === id });
  const height = st("height");
  const surfaces = st("surfaces");
  // It goes up for the photos; on the result it washes, wherever our trailer has a spot.
  const flies = work && st("trailer") !== "no";
  const up = flies || st("photos") === "yes" || st("photos") === "partly";
  const stands = height !== "plot";
  const base = height === "partly" || height === "no" ? SPLIT : F.y;
  // The floors in glass: from the 30 metre mark down when the building is taller, the upper half on a Partly.
  const glassFrom = height === "no" ? OVER : 0;
  const glassTo = surfaces === "partly" ? glassFrom + HALF : FLOORS;
  const glass: (r: number) => Pane = (r) => (r >= glassFrom && r < glassTo ? "glass" : "off");
  const mark = height === "no" ? SPLIT : height === "partly" ? F.y : F.y - 40;
  const hose = hoseTo(DRONE);

  const svg = useRef<SVGSVGElement>(null);
  useFlight(svg, { up, work: flies, run });

  return (
    <Drawing
      ground="accent"
      rest={!run || !up}
      viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
      preserveAspectRatio="xMidYMax meet"
      className={`${s.scene} absolute inset-0 h-full w-full overflow-visible`}
      style={{ "--front": url("front"), "--side": url("side"), "--glass": url("glass"), "--glass-side": url("glass-side") } as CSSProperties}
      data-scene=""
      data-work={work ? "" : undefined}
      data-run={run ? "" : undefined}
    >
      <g ref={(n) => void (svg.current = n?.ownerSVGElement ?? null)} />
      <Defs uid={uid} glass={panesPath(glassFrom, glassTo)} />
      <Backdrop url={url} />

      {/* The year round the sun: twelve months, each a tick on its dial. */}
      <Part {...at("regular")} className={s.year}>
        <circle cx={SUN.x} cy={SUN.y} r="50" pathLength={1} />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} style={{ "--i": i } as CSSProperties} d={i % 3 ? "M0-44v9" : "M0-44v14"} transform={`translate(${SUN.x} ${SUN.y}) rotate(${i * 30})`} />
        ))}
      </Part>

      <path d={`M${F.x} ${G}h${F.w}l${S.dx} ${S.dy}h-64L${X - 74} 600H${F.x - 96}z`} fill={url("shadow")} stroke="none" />
      <g clipPath={url("above")}>
        {/* The lobby and the floors under the mark stand whatever the height; the floors over it answer, unless
            all of it is under the mark and the tower is one piece. */}
        <Part key={height === "yes" ? "one" : "two"} id="height" state={stands ? "yes" : "plot"} asking={asking === "height"} className={s.tower}>
          <path className={stands ? s.front : s.hollow} d={front(base, G)} />
          <path className={stands ? s.side : s.hollow} d={side(base, G)} />
          <path className={s.empty} d={panesPath(base === SPLIT ? OVER : 0, FLOORS)} />
          <path className={s.door} d={doors} />
        </Part>
        <Part {...at("height")} className={s.tower}>
          <path className={height === "yes" || height === "partly" ? s.roof : s.hollow} d={`M${F.x} ${F.y}l${S.dx} ${S.dy}h${F.w}l${-S.dx} ${-S.dy}z`} />
          {base === SPLIT ? (
            <>
              <path className={height === "no" ? s.hollow : s.front} d={front(F.y, SPLIT)} />
              <path className={height === "no" ? s.hollow : s.side} d={side(F.y, SPLIT)} />
              <path className={s.empty} d={panesPath(0, OVER)} />
            </>
          ) : null}
        </Part>
      </g>

      <Part {...at("surfaces")} className={s.glass}>
        {surfaces === "plot" ? null : surfaces === "no" ? (
          <path d={panesPath(0, FLOORS)} />
        ) : (
          <>
            <Facade x={F.x} y={F.y} w={F.w} h={FLOORS * ROW} cols={F.cols} rows={FLOORS} gap={GAP} inset={GAP / 2} frame={false} pane={glass} className={s.panes} />
            <g transform={skew}>
              <Facade x={0} y={0} w={S.dx} h={FLOORS * ROW} cols={S.cols} rows={FLOORS} gap={GAP} inset={GAP / 2} frame={false} pane={glass} className={`${s.panes} ${s.sidePanes}`} />
            </g>
            {/* What the wash leaves: each floor in three runs, the side first, brought up as the water passes. */}
            <g stroke="none" fill={url("clean")}>
              {Array.from({ length: glassTo - glassFrom }, (_, i) => glassFrom + i).flatMap((r) => BAY.map((b, c) => <path key={`${r}-${c}`} data-floor={r} className={s.clean} style={paneStep(r, c)} d={panesPath(r, r + 1, b)} />))}
            </g>
            {/* The sky across the glass: one reflection, broken by every mullion. */}
            <g clipPath={url("panes")} stroke="none">
              <path data-sky="" className={s.sky} d="M70 430 336 96h52L122 430zM140 430 406 96h16L156 430zM170 560 436 226h84L254 560z" fill="var(--color-white)" fillOpacity=".24" />
            </g>
          </>
        )}
      </Part>

      <Part {...at("height-work")} className={s.rope}>
        <path d="M149 162V334l-15 24M149 334l15 24M141 162h16" />
        <path d="M127 358h44v7h-44zM178 366l2 13h11l2-13zM178 366c1-10 14-10 15 0" />
      </Part>

      <Part {...at("supply")} solid className={s.hose}>
        <path data-hose="" d={hose} />
        <path data-hose="" className={s.core} d={hose} />
        <path data-hose="" className={s.water} d={hose} />
      </Part>

      {/* Our trailer on the ground in front, over the hose's end: the drone stands beside it until it goes up. */}
      <Part {...at("trailer")} solid className={s.trailer}>
        <path className={s.foot} d={`M${TRAILER.x - 100} ${TRAILER.y + 4}h172l12-7h-172z`} />
        <Trailer {...TRAILER} load={up ? "out" : "in"} />
        {st("trailer") === "yes" && !up ? <Drone x={TRAILER.x + 128} y={TRAILER.y - 62 * 0.36} scale={0.36} lance={false} /> : null}
      </Part>

      <Part {...at("photos")} id="drone" state={flies ? "yes" : st("photos")} solid className={s.drone}>
        <g data-drone="" transform={`translate(${DRONE.x} ${DRONE.y}) scale(${DRONE.scale})`}>
          <g data-spray="" className={s.spray} transform="translate(-112 31)">
            <path d="M0-3-96-34V30L0 3z" fill={url("spray")} stroke="none" fillOpacity=".5" />
            <path className={s.jet} d="M0-2-92-26M-1 0-96-7M-1 1-96 13M0 2-90 28" />
          </g>
          <Drone />
        </g>
      </Part>
      {/* The photos of the clean, and the film. */}
      <Part {...at("photos")} solid className={s.photos}>
        <path d="M20 436l45-7 6 41-45 7z" fill="var(--d-shade)" />
        <path d="M10 434h48v44H10z" fill="var(--d-face)" />
        <path d="M15 439h38v28H15z" fill="var(--d-shade)" strokeOpacity=".6" />
        <path d="M22 467v-18h11v18M33 467v-12h12v12M22 454.5h11M22 460h11" strokeOpacity=".75" />
        <circle cx="46" cy="446" r="2.6" fill="var(--d-glow)" stroke="none" />
        <path d="M8 490h62v44H8z" fill="var(--d-face)" />
        <path d="M8 498.5h62M8 525.5h62" strokeOpacity=".6" />
        <path d="M14 494.3h5M25 494.3h5M36 494.3h5M47 494.3h5M58 494.3h5M14 529.8h5M25 529.8h5M36 529.8h5M47 529.8h5M58 529.8h5" strokeWidth="2.5" />
        <path d="M34.5 505.5l11 6.5-11 6.5z" fill="var(--d-glow)" />
      </Part>

      <Part {...at("height")} className={s.measure}>
        <path d={`M86 ${G}V${mark}`} pathLength={1} />
        <path d={`M78 ${G}h16M78 ${mark}h${height === "no" ? 28 : 16}`} />
      </Part>
    </Drawing>
  );
}
