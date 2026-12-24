import type { ReactNode, SVGProps } from "react";
import { LOGO_LETTERS } from "@/components/ui/Wordmark";
import styles from "./kit.module.css";

// The drawing kit: the owner's drone, the trailer it comes on and the buildings it washes, as line drawings in one hand, for
// every coded picture that is not a product screen (the settings cards, the fit check, the safety sheet, the
// solution pages' own sections). Drawn for this site from the owner's renders (scripts/media/masters); no other
// site's icons or artwork are traced or reused (CLAUDE.md). Each piece is a <g> placed by its own x and y inside
// a `Drawing`, which sets the colours for its ground (kit.module.css). Lines keep their weight at any scale.

export type Ground = "light" | "night" | "accent";

/** The svg every kit piece sits in: its ground's colours, and `rest` to hold the rotors and the spray still. */
export function Drawing({ ground = "light", rest = false, className = "", children, ...svg }: { ground?: Ground; rest?: boolean; className?: string; children: ReactNode } & Omit<SVGProps<SVGSVGElement>, "ref">) {
  return (
    <svg fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} aria-hidden="true" {...svg} data-ground={ground} data-rest={rest ? "" : undefined} className={`${styles.ground} ${className}`}>
      {children}
    </svg>
  );
}

/** Where things sit on the drone, in its own units about its centre, facing left: the hose leaves the belly at
 *  `hose`, the water leaves the lance at `nozzle`, and the skids stand on `feet`. */
export const DRONE_AT = { hose: [38, 17], nozzle: [-109, 31], feet: 62, width: 292, height: 104 } as const;

const BODY = "M-58 6C-56-5-40-15-17-22 4-28 33-31 45-24c6 3.4 6 10 11 17 3 4.4 3 13-1.5 16.4C43 17.5-20 19.5-38 15.6-49 13.4-57.5 11-58 6Z";

function Rotor({ x, y, far = false }: { x: number; y: number; far?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={far ? "var(--d-soft)" : "var(--d-line)"}>
      <ellipse cx="0" cy="-8.5" rx={far ? 26 : 32} ry={far ? 1.4 : 1.8} fill={far ? "var(--d-soft)" : "var(--d-line)"} fillOpacity=".14" stroke="none" />
      <path className={styles.blade} d={far ? "M-26-8.5h52" : "M-32-8.5h64"} strokeOpacity=".75" />
      <path d="M-5.5-6.5h11v7.5a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2z" fill="var(--d-face)" />
      <path d="M-5.5-2.6h11" />
    </g>
  );
}

/**
 * The drone from its side, facing left by default: the teardrop body with its hump at the back, four arms, the
 * skids, and the lance slung under the nose with its lit ring. About 292 by 104 units at scale 1, centred.
 * `spray` runs water from the nozzle, `reach` units long; `lance={false}` is the drone parked or travelling.
 */
export function Drone({ x = 0, y = 0, scale = 1, facing = "left", lance = true, spray = false, reach = 44, className, ...g }: { x?: number; y?: number; scale?: number; facing?: "left" | "right"; lance?: boolean; spray?: boolean; reach?: number } & Omit<SVGProps<SVGGElement>, "x" | "y" | "scale" | "spacing">) {
  const [nx, ny] = DRONE_AT.nozzle;
  return (
    <g className={className} {...g}>
      <g transform={`translate(${x} ${y}) scale(${facing === "right" ? -scale : scale} ${scale})`}>
        {/* The far side: arms, rotors and the far skid, in the quieter line. */}
        <g stroke="var(--d-soft)">
          <path d="M-34-8-76-15M30-14l46-7" strokeWidth="2.5" />
          <Rotor x={-80} y={-15} far />
          <Rotor x={80} y={-21} far />
          <path d="M-14 16-24 50M22 16l10 34M-38 50h84" />
        </g>
        {/* The lance: its pivot under the nose, the boom, the round head with the lit ring and three tips. */}
        {lance ? (
          <g stroke="var(--d-line)">
            <path d="M-32 27.5h-55" strokeWidth="2.5" />
            <rect x="-38" y="21" width="27" height="12" rx="2.5" fill="var(--d-face)" />
            <circle cx="-31" cy="27" r="3" stroke="var(--d-glow)" />
            <path d="M-26 21v-5M-16 21v-4" />
            <circle cx="-96" cy="29" r="9" fill="var(--d-face)" />
            <circle cx="-96" cy="29" r="5.4" stroke="var(--d-glow)" strokeWidth="2" />
            <path d="M-105 25.5h-4M-105.5 30h-4.5M-104.5 34.5h-4" />
          </g>
        ) : null}
        {spray ? (
          <g stroke="var(--d-water)">
            <path className={styles.jet} d={`M${nx - 2} ${ny - 4}l${-reach} ${-reach * 0.3}`} strokeOpacity=".75" />
            <path className={styles.jet} d={`M${nx - 3} ${ny - 1.5}l${-reach} ${-reach * 0.1}`} />
            <path className={styles.jet} d={`M${nx - 3} ${ny + 1}l${-reach} ${reach * 0.1}`} />
            <path className={styles.jet} d={`M${nx - 2} ${ny + 3.5}l${-reach} ${reach * 0.3}`} strokeOpacity=".75" />
          </g>
        ) : null}
        {/* The near skid: two struts, a brace, the tube and its two pale feet. */}
        <g stroke="var(--d-line)">
          <path d="M-22 16-36 56M20 16l14 40" strokeWidth="2" />
          <path d="M-29.5 37h57" />
          <path d="M-50 56h98" strokeWidth="2.5" />
          <path d="M-52 57.5h17v4.5h-17zM33 57.5h17v4.5H33z" fill="var(--d-face)" />
        </g>
        {/* The near arms, then the body over their roots. */}
        <g stroke="var(--d-line)">
          <path d="M-46 1-112-2M48-4l64-6" strokeWidth="3" />
          <path d="M-57-1.5l11 .8M57-6.8 47-6" strokeWidth="6" />
        </g>
        <path d={BODY} fill="var(--d-face)" stroke="none" />
        {/* The belly in shadow, the outline over both, the belly line, the sensor slot in the nose, the vents,
            and the mast on the back. */}
        <path d="M-56 9C-38 5.4 36 4.2 57 5.8 55.5 12 48 15.6 36 16.6-4 19-53 18.6-56 9Z" fill="var(--d-shade)" stroke="none" />
        <path d={BODY} stroke="var(--d-line)" />
        <path d="M-56 9C-38 5.4 36 4.2 57 5.8" stroke="var(--d-line)" strokeOpacity=".7" />
        <path d="M-47.5-2.2-26-9.4v3.4L-47.5 1.4z" fill="var(--d-line)" stroke="var(--d-line)" strokeWidth="1" />
        <path d="M-20-2.4h.01M-14-3h.01M-8-3.5h.01M-2-3.9h.01M4-4.2h.01M10-4.4h.01" stroke="var(--d-line)" strokeWidth="2" strokeOpacity=".7" />
        <path d="M-2-27v-5.5h16V-29" fill="var(--d-face)" stroke="var(--d-line)" />
        <path d="M27-29v-5.5M19-35.5h16" stroke="var(--d-line)" strokeWidth="2" />
        {/* The hose's fitting. */}
        <path d="M34.5 15.6h7v5h-7z" fill="var(--d-face)" stroke="var(--d-line)" />
        <Rotor x={-114} y={-3} />
        <Rotor x={114} y={-11} />
      </g>
    </g>
  );
}

/** The dock from the front, standing on `y`, 120 units wide and 72 tall at scale 1 (its lids reach 116 when
 *  open). Closed, its bay is lit behind the glass; open, the two lids stand up at the sides. */
export function Dock({ x = 0, y = 0, scale = 1, open = false, parked = false, className }: { x?: number; y?: number; scale?: number; open?: boolean; parked?: boolean; className?: string }) {
  return (
    <g className={className} transform={`translate(${x} ${y}) scale(${scale})`} stroke="var(--d-line)">
      {open ? (
        <>
          <path d="M-60-58-75-112l28 5L-34-58zM60-58l15-54-28 5L34-58z" fill="var(--d-face)" />
          <path d="M-60 0v-58H60V0z" fill="var(--d-face)" />
        </>
      ) : (
        <path d="M-60 0v-56l17-14h86l17 14V0z" fill="var(--d-face)" />
      )}
      <path d="M-52-54H52v30H-52z" fill="var(--d-glow)" fillOpacity=".18" stroke="none" />
      {parked ? <Drone x={0} y={-39.5} scale={0.3} lance={false} /> : null}
      <path d="M-52-54H52v30H-52z" strokeOpacity=".6" />
      <path d="M-52-24H52" stroke="var(--d-glow)" strokeWidth="2.5" />
      <path d="M-54-20h51v15h-51zM3-20h51v15H3z" fill="var(--d-shade)" />
      <path d="M-49-16h41M-49-12.5h41M-49-9h41M8-16h41M8-12.5h41M8-9h41" strokeOpacity=".55" strokeWidth="1" />
      <path d="M-62 0H62" strokeWidth="2.5" />
    </g>
  );
}

/** Where things sit on the trailer, in its own units, standing on y = 0 with its tow bar to the right: the hose
 *  leaves the reel at `hose`, straight up; the drone rides with its skids on `rack`. From `left` to `right`, `height`
 *  tall (`packed` with the drone aboard). */
export const TRAILER_AT = { hose: [-52.5, -61], rack: [24, -71], left: -62, right: 101, height: 84, packed: 111 } as const;

const MARK = 0.0064; // the logo's letters on the side board: 31 units wide

/**
 * The Lienry trailer from its side, standing on `y`: the hose reel over the tail, then a frame with the pump and the
 * box of spare batteries inside it. We bring it and take it away, so the drone lifts off and lands beside it, on the
 * ground. `load` is where the day is: "out" while a clean runs (the hose is off the reel), "in" with the hose reeled in
 * and the drone beside it, "packed" with the drone on the frame's top, ready for the road. `facing` is the way the tow
 * bar points; the reel, and the drone's side, are at the other end. Under about 70px wide pass `plain`, which leaves
 * out what would fill in; `mark` letters its side with the logo, from about 250px. The wheel and the reel carry
 * `data-wheel` and `data-reel`, so a scene can turn them.
 */
export function Trailer({ x = 0, y = 0, scale = 1, facing = "right", load = "in", plain = false, mark = false, className, ...g }: { x?: number; y?: number; scale?: number; facing?: "left" | "right"; load?: "out" | "in" | "packed"; plain?: boolean; mark?: boolean } & Omit<SVGProps<SVGGElement>, "x" | "y" | "scale" | "spacing">) {
  const flip = facing === "left";
  const coils = plain ? [load === "out" ? 10 : 15] : load === "out" ? [14.5, 11] : [19, 15, 11];
  return (
    <g className={className} {...g}>
      <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} stroke="var(--d-line)">
        {/* The tow bar, its coupling and the jockey wheel. */}
        <path d="M62-28 95-20M62-21.5 88-20" strokeWidth="2.5" />
        <path d="M91-24h10v6.5H91z" fill="var(--d-face)" />
        <path d="M79-34v26" strokeWidth="2.5" />
        <circle cx="79" cy="-4.5" r="4.5" fill="var(--d-face)" />
        {/* The reel on its stand, with the hose wound on it. */}
        <path d="M-51-37l13-24 13 24" strokeWidth="2.5" />
        <g data-reel="">
          <circle cx="-38" cy="-61" r="23" fill="var(--d-face)" />
          {coils.map((r) => (
            <circle key={r} cx="-38" cy="-61" r={r} stroke="var(--d-water)" strokeWidth={plain ? 3 : 2.5} />
          ))}
          {plain ? (
            <circle cx="-38" cy="-61" r="3" fill="var(--d-line)" />
          ) : (
            <>
              <circle cx="-38" cy="-61" r="7" fill="var(--d-shade)" />
              <path d="M-42.95-65.95l9.9 9.9M-33.05-65.95l-9.9 9.9" />
            </>
          )}
        </g>
        {/* The frame, with the pump and the spare batteries in it. */}
        <path d="M-10-37v-34M58-37v-34" strokeWidth="2" />
        <path d="M-3-37v-23a3 3 0 0 1 3-3h27a3 3 0 0 1 3 3v23z" fill="var(--d-face)" />
        <path d="M35-37v-17h18v17z" fill="var(--d-face)" />
        {plain ? null : (
          <>
            <path d="M-3-44h-10" strokeWidth="2.5" />
            <path d="M3-56h10M3-51.5h10M3-47h10M3-42.5h10" strokeOpacity=".6" strokeWidth="1" />
            <circle cx="21" cy="-53" r="5.5" fill="var(--d-shade)" />
            <path d="M21-53l2.6-2.7" stroke="var(--d-glow)" />
            <path d="M40-54v-3.5h8v3.5" />
            <path d="M39.5-48.5v6.5M44-48.5v6.5M48.5-48.5v6.5" stroke="var(--d-glow)" strokeWidth="2.5" />
          </>
        )}
        <path d="M-15-71h78" strokeWidth="2.5" />
        {/* The body: its side boards, the tail light, the guard and the wheel. */}
        <path d="M-62-37H62v17H-62z" fill="var(--d-face)" />
        {plain ? null : <path d="M-62-32.5H62" strokeOpacity=".5" strokeWidth="1" />}
        <path d="M-61-29.5h4v6h-4z" fill="var(--d-glow)" stroke="none" />
        {mark ? (
          <g transform={flip ? `translate(-19.7 -29.3) scale(${-MARK} ${MARK})` : `translate(-51 -29.3) scale(${MARK})`} fill="var(--d-logo)" stroke="none">
            {LOGO_LETTERS.slice(0, 6).map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
        ) : null}
        <path d="M-16.5-20a18.5 18.5 0 0 1 37 0" fill="var(--d-shade)" />
        <g data-wheel="">
          <circle cx="2" cy="-13" r="13" fill="var(--d-face)" strokeWidth="2.5" />
          {plain ? (
            <circle cx="2" cy="-13" r="3" fill="var(--d-line)" />
          ) : (
            <>
              <circle cx="2" cy="-13" r="7" />
              <path d="M2-20v14M-5-13H9" />
              <circle cx="2" cy="-13" r="1.5" fill="var(--d-face)" />
            </>
          )}
        </g>
        {load === "packed" ? <Drone x={TRAILER_AT.rack[0]} y={TRAILER_AT.rack[1] - DRONE_AT.feet * 0.3 + 0.4} scale={0.3} lance={false} /> : null}
      </g>
    </g>
  );
}

/** Where the hose leaves a placed trailer's reel, heading straight up: the start of a `hosePath`. */
export function reelAt({ x, y, scale = 1, facing = "right" }: { x: number; y: number; scale?: number; facing?: "left" | "right" }): [number, number] {
  const [hx, hy] = TRAILER_AT.hose;
  return [x + hx * scale * (facing === "left" ? -1 : 1), y + hy * scale];
}

export type Pane = "glass" | "dull" | "mark" | "off";

/**
 * A facade as an elevation: `cols` by `rows` panes in a box from (x, y), top left, with its own frame. `pane`
 * says each one's state (default dull); a floor line runs under every row when `floors` is set. Each pane
 * carries `data-r` and `data-c`, so a section can wash it with CSS alone (a transition on fill, delayed by row).
 */
export function Facade({ x, y, w, h, cols, rows, gap = 3, inset = 6, pane = () => "dull", floors = false, frame = true, className }: { x: number; y: number; w: number; h: number; cols: number; rows: number; gap?: number; inset?: number; pane?: (r: number, c: number) => Pane; floors?: boolean; frame?: boolean; className?: string }) {
  const pw = (w - inset * 2 - gap * (cols - 1)) / cols;
  const ph = (h - inset * 2 - gap * (rows - 1)) / rows;
  const fills: Record<Pane, string> = { glass: "var(--d-glass)", dull: "var(--d-dull)", mark: "var(--d-mark)", off: "transparent" };
  return (
    <g className={className}>
      {frame ? <rect x={x} y={y} width={w} height={h} rx="2" stroke="var(--d-line)" /> : null}
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => (
          <rect key={`${r}-${c}`} data-r={r} data-c={c} x={+(x + inset + c * (pw + gap)).toFixed(2)} y={+(y + inset + r * (ph + gap)).toFixed(2)} width={+pw.toFixed(2)} height={+ph.toFixed(2)} rx={Math.min(1.5, pw / 6)} fill={fills[pane(r, c)]} />
        )),
      )}
      {floors
        ? Array.from({ length: rows - 1 }, (_, r) => <path key={r} d={`M${x} ${(y + inset + (r + 1) * (ph + gap) - gap / 2).toFixed(2)}h${w}`} stroke="var(--d-soft)" strokeWidth="1" />)
        : null}
    </g>
  );
}

const slant = (x: number, y: number, dx: number, w: number, h: number) => `M${x} ${y}h${w}l${-dx} ${h}h${-w}z`;

/**
 * A house from the front, standing on `y`, about 290 units wide and 146 tall at scale 1: a gabled room with
 * folding glass doors, and a wing whose roof carries two rows of four solar panels (`panel` says each one's
 * state). `glass` says whether the doors and the windows are washed.
 */
export function House({ x = 0, y = 0, scale = 1, glass = true, panel = () => "glass", className }: { x?: number; y?: number; scale?: number; glass?: boolean; panel?: (r: number, c: number) => Pane; className?: string }) {
  const g = glass ? "var(--d-glass)" : "var(--d-dull)";
  const fills: Record<Pane, string> = { glass: "var(--d-glass)", dull: "var(--d-dull)", mark: "var(--d-mark)", off: "transparent" };
  return (
    <g className={className} transform={`translate(${x} ${y}) scale(${scale})`} stroke="var(--d-line)">
      <path d="M-148 0v-62H-6V0z" fill="var(--d-face)" />
      <path d="M-164-62-134-122H-2v60z" fill="var(--d-face)" />
      {[0, 1].map((r) =>
        [0, 1, 2, 3].map((c) => <path key={`${r}-${c}`} data-r={r} data-c={c} d={slant(-124 + c * 27 - r * 12, -113 + r * 24, 10.5, 24, 21)} fill={fills[panel(r, c)]} strokeWidth="1" />),
      )}
      <path d="M-132-42h44v27h-44zM-72-42h44v27h-44z" fill={g} data-window="" />
      <path d="M-110-42v27M-50-42v27M-132-28.5h44M-72-28.5h44" strokeWidth="1" />
      <path d="M-10 0v-78L52-140l62 62V0z" fill="var(--d-face)" />
      <path d="M-24-68 52-144 128-68" strokeWidth="2.5" />
      <path d="M8-60h88V0H8z" fill={g} data-window="" />
      <path d="M30-60V0M52-60V0M74-60V0" />
      <circle cx="52" cy="-95" r="9" fill={g} data-window="" />
      <path d="M43-95h18M52-104v18" strokeWidth="1" />
    </g>
  );
}

/** A tap on its post, about 34 units tall at scale 1, facing right. */
export function Tap({ x = 0, y = 0, scale = 1, className }: { x?: number; y?: number; scale?: number; className?: string }) {
  return (
    <g className={className} transform={`translate(${x} ${y}) scale(${scale})`} stroke="var(--d-line)">
      <path d="M0 0v-26h9c4 0 6 2 6 6v3" strokeWidth="2.5" />
      <path d="M5-26v-6M0-32h10" strokeWidth="2" />
    </g>
  );
}

/**
 * One ground-mounted table of solar panels, leaning away from the viewer: `cols` by two panels, about
 * 26 units a panel wide and 52 tall at scale 1, on two legs, its front foot at (x, y).
 */
export function SolarTable({ x = 0, y = 0, scale = 1, cols = 6, panel = () => "glass", className }: { x?: number; y?: number; scale?: number; cols?: number; panel?: (r: number, c: number) => Pane; className?: string }) {
  const fills: Record<Pane, string> = { glass: "var(--d-glass)", dull: "var(--d-dull)", mark: "var(--d-mark)", off: "transparent" };
  const w = cols * 26;
  return (
    <g className={className} transform={`translate(${x} ${y}) scale(${scale})`} stroke="var(--d-line)">
      <path d={`M16 0v-22M${w - 4} 0v-22`} strokeWidth="2.5" />
      {[0, 1].map((r) =>
        Array.from({ length: cols }, (_, c) => <path key={`${r}-${c}`} data-r={r} data-c={c} d={slant(24 + c * 26 - r * 12, -62 + r * 24, 12, 26, 24)} fill={fills[panel(r, c)]} strokeWidth="1" />),
      )}
      <path d={`M24-62h${w}l-24 48H0z`} strokeWidth="2" />
    </g>
  );
}

/** The hose from the trailer to the drone: an easy S between two points, in the line's colour, with the water in
 *  it as a brighter run inside. `sag` is how far it bows sideways (its sign picks the side). */
export function hosePath(from: readonly [number, number], to: readonly [number, number], sag = 40) {
  const [ax, ay] = from;
  const [bx, by] = to;
  const my = (ay + by) / 2;
  return `M${ax} ${ay}C${ax} ${my} ${bx + sag} ${my} ${bx} ${by}`;
}

/** Where the hose meets a placed drone: its fitting, for `hosePath`. */
export function hoseAt({ x, y, scale = 1, facing = "left" }: { x: number; y: number; scale?: number; facing?: "left" | "right" }): [number, number] {
  const [hx, hy] = DRONE_AT.hose;
  return [x + hx * scale * (facing === "right" ? -1 : 1), y + (hy + 4) * scale];
}

/** Where the water leaves a placed drone. */
export function nozzleAt({ x, y, scale = 1, facing = "left" }: { x: number; y: number; scale?: number; facing?: "left" | "right" }): [number, number] {
  const [nx, ny] = DRONE_AT.nozzle;
  return [x + nx * scale * (facing === "right" ? -1 : 1), y + ny * scale];
}
