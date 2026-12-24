"use client";

import type { CSSProperties, ReactNode } from "react";
import { Drawing, House, Trailer, reelAt, type Ground } from "@/components/drawings/kit";
import { DemoTag } from "@/components/ui/DemoTag";
import s from "./HeroDemoCard.module.css";

/**
 * One solution page's hero story, told on one card. Every string is demo data except the button's label.
 * `found` is the moment that asks for the press, `wash` the work, `done` where the story ends and starts.
 */
export type HeroStoryCard = {
  story: "facade" | "home" | "array";
  /** The card's description, read as one image. */
  label: string;
  title: string;
  sub: string;
  look: { text: string; note: string };
  found: { text: string; note: string; button: string };
  wash: { text: string; value: string };
  done: { text: string; note: string };
};

const W = 340;
const H = 190;

/** One layer of the scene. The layers are stacked svgs, so a wash front is a clip on a box and never on a shape. */
function Layer({ ground, className = "", style, children }: { ground: Ground; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <Drawing ground={ground} viewBox={`0 0 ${W} ${H}`} className={`absolute inset-0 size-full ${className}`} style={style}>
      {children}
    </Drawing>
  );
}

/** A washed layer: `l` and `r` are its edges from the card's left and right, in units, so the water's front has them. */
function Washed({ ground, pass, l, r, children }: { ground: Ground; pass: 1 | 2 | 3; l: number; r: number; children: ReactNode }) {
  const p = (n: number) => `${((n / W) * 100).toFixed(2)}%`;
  return (
    <Layer ground={ground} className={`${s.washed} ${s[`pass${pass}`]}`} style={{ "--l": p(l), "--r": p(r), "--l0": p(W - r), "--r0": p(W - l) } as CSSProperties}>
      {children}
    </Layer>
  );
}

const BODY = "M-14 1.5C-12.5-5-2-8 9-7c4 .4 4.5 9 0 9.6C1 3.8-10 4.2-14 1.5Z";
const FRAME = "M-7 5h-15M-5 3-8 11.5M7 3l3 8.5M-13 11.5h27M-11-1-25-2.5M10-3l15-1.5M-25-2.5v-3M25-4.5v-3";

/**
 * The drone at 56 units wide: the kit's drone with the lines it can carry at this size, facing left, the water ahead
 * of it. A dark or light edge runs round it, so it stands off the panes it flies over.
 */
function MiniDrone({ lands = false }: { lands?: boolean }) {
  const blades = <path className={s.blade} d="M-34-6h18M16-8h18" />;
  return (
    <g className={s.turn}>
      <path className={s.fan} d="M-27 5-41-15v40z" fill="url(#fan)" stroke="none" />
      <path d={`${FRAME}${BODY}M-34-6h18M16-8h18`} stroke="var(--d-halo)" strokeWidth="5" />
      <circle cx="-24" cy="5" r="5" fill="var(--d-halo)" stroke="none" />
      <g stroke="var(--d-line)">
        <path d={FRAME} strokeWidth="1.75" />
        <circle cx="-24" cy="5" r="2.6" fill="var(--d-face)" stroke="var(--d-glow)" />
        <path d={BODY} fill="var(--color-white)" />
        {lands ? (
          <>
            <path className={s.landed} d="M-34-6h18M16-8h18" />
            <g className={s.aloft}>{blades}</g>
          </>
        ) : (
          blades
        )}
      </g>
    </g>
  );
}

/** The dock, 44 units wide, open: its back lids, and in front of the drone its lit box. */
const dockBack = "M-22-19-28-39l11 2 5 18M22-19l6-20-11 2-5 18";
function DockFront() {
  return (
    <>
      <path d="M-22 0v-20h44V0z" fill="var(--d-face)" stroke="var(--d-line)" />
      <path d="M-17-15h34" stroke="var(--d-glow)" strokeWidth="2.5" />
      <path d="M-17-9h14M-17-5h14M3-9h14M3-5h14" stroke="var(--d-soft)" />
    </>
  );
}

/** What flies: the hose down to where the dock feeds it, the light of the scan, and the drone. */
function Flight({ ground, beam = 0, hoseV, dock, tail }: { ground: Ground; beam?: number; hoseV?: { clip: string; d: string; y: number }; dock?: [number, number]; tail?: string }) {
  return (
    <>
      {hoseV ? (
        <Layer ground={ground} style={{ clipPath: hoseV.clip }}>
          <g className={s.drone}>
            <path d={hoseV.d} stroke="var(--d-halo)" strokeWidth="5" />
            <path d={hoseV.d} stroke="var(--d-water)" strokeWidth="2" />
          </g>
        </Layer>
      ) : null}
      <Layer ground={ground} className="overflow-visible">
        <defs>
          <linearGradient id="fan" x1="-27" x2="-41" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--d-spray)" stopOpacity=".95" />
            <stop offset="1" stopColor="var(--d-spray)" stopOpacity=".25" />
          </linearGradient>
          <linearGradient id="beam" x1="0" x2="1">
            <stop stopColor="var(--d-spray)" stopOpacity="0" />
            <stop offset="1" stopColor="var(--d-spray)" stopOpacity=".6" />
          </linearGradient>
        </defs>
        <rect className={s.beam} x="-46" y={beam} width="46" height="150" fill="url(#beam)" stroke="none" />
        {dock ? (
          <g transform={`translate(${dock[0]} ${dock[1]})`}>
            <path d={dockBack} fill="var(--d-face)" stroke="var(--d-line)" />
          </g>
        ) : null}
        {hoseV ? (
          <g className={s.hoseX} style={{ "--hy": hoseV.y } as CSSProperties}>
            <path d="M0 0h100" stroke="var(--d-water)" strokeWidth="2" />
          </g>
        ) : null}
        <g className={s.drone}>
          {tail ? (
            <>
              <path d={tail} stroke="var(--d-halo)" strokeWidth="5" />
              <path d={tail} stroke="var(--d-line)" strokeWidth="2" />
            </>
          ) : null}
          <MiniDrone />
        </g>
        {dock ? (
          <g transform={`translate(${dock[0]} ${dock[1]})`}>
            <DockFront />
          </g>
        ) : null}
      </Layer>
    </>
  );
}

/** The hose in a unit box, from the reel (0 0) to the drone's belly (100 100): `feed` stretches it between the two. */
const HOSE = "M0 0C0 55 100 45 100 100";

type Stand = { x: number; y: number; scale: number; facing: "left" | "right" };

/** What works at a house: the trailer on the ground, the hose from its reel up to the drone, and the drone. */
function TrailerFlight({ ground, trailer }: { ground: Ground; trailer: Stand }) {
  const [reelX, reelY] = reelAt(trailer);
  return (
    <Layer ground={ground} className="overflow-visible">
      <defs>
        <linearGradient id="fan" x1="-27" x2="-41" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--d-spray)" stopOpacity=".95" />
          <stop offset="1" stopColor="var(--d-spray)" stopOpacity=".25" />
        </linearGradient>
      </defs>
      <path d={`M${trailer.x + (trailer.facing === "right" ? 42 : -42)} ${trailer.y + 0.75}h${trailer.facing === "right" ? -140 : 140}`} stroke="var(--d-soft)" strokeWidth="1" />
      <Trailer {...trailer} plain className={s.trailer} />
      <g className={s.aloft}>
        <g className={s.hose} style={{ "--kx": +reelX.toFixed(2), "--ky": +reelY.toFixed(2) } as CSSProperties}>
          <path d={HOSE} stroke="var(--d-halo)" strokeWidth="5" />
          <path d={HOSE} stroke="var(--d-line)" strokeWidth="2" />
        </g>
      </g>
      <g className={s.drone}>
        <MiniDrone lands />
      </g>
    </Layer>
  );
}

const range = (n: number) => Array.from({ length: n }, (_, k) => k);

/* The facade: twelve panes across, six floors down from the parapet, the rest of the tower below the card's foot. */
const pane = (r: number, c: number) => `M${43.5 + c * 19} ${52.5 + r * 23}h16v19.5h-16z`;
/* The debris: this face's two zones. */
const dirty: [number, number][] = [[0, 2], [0, 3], [1, 3], [2, 8], [2, 9], [3, 9], [3, 8]];

function FacadeScene() {
  return (
    <div className={`${s.scene} ${s.facade}`}>
      <Layer ground="night">
        <g stroke="none" fill="var(--color-ink-raised)">
          <path d="M0 100h20v90H0zM290 84h50v106h-50zM24 132h9v58h-9z" />
        </g>
        <path d="M6 112h4M6 126h4M300 98h5M314 98h5M300 114h5M328 114h5M314 146h5M328 130h5" stroke="var(--color-accent-on-dark)" strokeOpacity=".35" />
        <path d="M38 190V46h236v144" fill="var(--color-night)" stroke="var(--d-soft)" />
        <path d="M32 46h248" stroke="var(--d-line)" strokeWidth="2.5" />
        <path d={range(6).flatMap((r) => range(12).map((c) => pane(r, c))).join("")} fill="var(--color-ink-hover)" stroke="none" />
      </Layer>
      <Layer ground="night" className={s.shaded}>
        <path d={dirty.map(([r, c]) => pane(r, c)).join("")} fill="var(--color-debris-on-dark)" stroke="none" />
      </Layer>
      {([1, 2, 3] as const).map((p) => (
        <Washed key={p} ground="night" pass={p} l={42} r={70}>
          <defs>
            <linearGradient id={`glass-${p}`} x1="42" y1="50" x2="270" y2="190" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--color-sky)" />
              <stop offset=".42" stopColor="var(--color-accent-on-dark)" />
              <stop offset="1" stopColor="var(--color-water)" />
            </linearGradient>
          </defs>
          <path d={[0, 1].flatMap((k) => range(12).map((c) => pane((p - 1) * 2 + k, c))).join("")} fill={`url(#glass-${p})`} stroke="none" />
        </Washed>
      ))}
      <Flight ground="night" beam={48} dock={[80, 45]} hoseV={{ clip: "inset(24.2% 0 0 0)", d: "M0-8V-200", y: 42 }} />
    </div>
  );
}

/* The house: the kit's own, its panels, its glass and its drive laid over it washed, each drawn at the kit's measures. */
const HOUSE = "translate(152 150) scale(.88)";
const solar = [0, 1].flatMap((r) => range(4).map((c) => `M${-124 + c * 27 - r * 12} ${-113 + r * 24}h24l-10.5 21h-24z`)).join("");
const glass = "M-132-42h44v27h-44zM-72-42h44v27h-44zM8-60h88V0H8z";
const bars = "M-110-42v27M-50-42v27M-132-28.5h44M-72-28.5h44M30-60V0M52-60V0M74-60V0";
const drive = "M160 153h76l20 37H140z";
const joints = "M154 165h88M147 177h102M185 153l-7 37M211 153l7 37";

function HomeScene() {
  const clean = "url(#home-glass)";
  return (
    <div className={`${s.scene} ${s.home}`}>
      <Layer ground="accent">
        <circle cx="304" cy="34" r="46" fill="var(--color-white)" fillOpacity=".07" stroke="none" />
        <circle cx="304" cy="34" r="19" fill="var(--color-white)" fillOpacity=".16" stroke="none" />
        <path d="M0 151h340v39H0z" fill="var(--color-accent-hover)" fillOpacity=".55" stroke="none" />
        <path d="M0 150.5h340" stroke="var(--d-soft)" />
        <House x={152} y={150} scale={0.88} glass={false} panel={() => "dull"} />
        <path d={drive} fill="var(--d-dull)" stroke="var(--d-soft)" />
        <path d={joints} stroke="var(--d-soft)" strokeWidth="1" />
      </Layer>
      {/* What the pointer has chosen: a dashed edge that stays until the water has been over it. */}
      <Layer ground="accent">
        <g stroke="var(--color-white)" strokeWidth="2" strokeDasharray="4 4" transform={HOUSE}>
          <path className={s.pick1} d="M-127-118H-11L-37-63.5h-117z" />
          <path className={s.pick2} d="M-137-47H-23v37h-114zM3-65h98V3H3z" />
        </g>
        <path className={s.pick3} d={drive} stroke="var(--color-white)" strokeWidth="2" strokeDasharray="4 4" />
      </Layer>
      <Washed ground="accent" pass={1} l={22} r={200}>
        <defs>
          <linearGradient id="home-glass" x1="30" y1="45" x2="250" y2="190" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--color-white)" />
            <stop offset="1" stopColor="var(--color-accent-on-dark)" />
          </linearGradient>
        </defs>
        <path d={solar} transform={HOUSE} fill="var(--color-sky)" stroke="var(--color-accent)" />
        <path d={range(4).map((c) => `M${-112 + c * 27}-113l-10.5 21M${-124 + c * 27}-89l-10.5 21`).join("")} transform={HOUSE} stroke="var(--color-water)" strokeWidth="1" />
      </Washed>
      <Washed ground="accent" pass={2} l={34} r={100}>
        <path d={glass} transform={HOUSE} fill="var(--color-sky)" stroke="var(--color-white)" />
        <path d={bars} transform={HOUSE} stroke="var(--color-accent)" strokeWidth="1" />
        <path d="M14-34 30-52M14-22l26-29M80-8l14-16" transform={HOUSE} stroke="var(--color-white)" strokeWidth="2" />
      </Washed>
      <Washed ground="accent" pass={3} l={138} r={82}>
        <path d={drive} fill={clean} stroke="var(--color-white)" />
        <path d={joints} stroke="var(--color-water)" strokeWidth="1" />
      </Washed>
      <TrailerFlight ground="accent" trailer={{ x: 45, y: 184, scale: 0.4, facing: "left" }} />
    </div>
  );
}

/* The array: four rows running away from the viewer to one vanishing point, D nearest, washed in two passes. */
const at = (k: number, y: number) => (170 + (k * 25 * (y + 70)) / 260).toFixed(1);
const rows = { a: [46, 58], b: [65, 81], c: [90, 113], d1: [124, 148], d2: [148, 180] } as const;
const row = ([t, b]: readonly [number, number]) => `M0 ${t}h340V${b}H0z`;
const columns = ([t, b]: readonly [number, number]) => range(31).map((n) => `M${at(n - 15, t)} ${t}L${at(n - 15, b)} ${b}`).join("");
const cell = (k: number, [t, b]: readonly [number, number]) => `M${at(k, t)} ${t}L${at(k + 1, t)} ${t}L${at(k + 1, b)} ${b}L${at(k, b)} ${b}z`;

function Rows({ of, fill, line }: { of: readonly (readonly [number, number])[]; fill: string; line: string }) {
  return (
    <>
      <path d={of.map(row).join("")} fill={fill} stroke="none" />
      <path d={of.map(columns).join("")} stroke={line} strokeWidth="1" />
      <path d={of.map(([t, b]) => `M0 ${t}h340M0 ${b}h340`).join("")} stroke="var(--color-white)" />
    </>
  );
}

function ArrayScene() {
  const clean = "url(#array-glass)";
  const line = "rgb(255 255 255 / 0.5)";
  return (
    <div className={`${s.scene} ${s.array}`}>
      <Layer ground="light">
        <defs>
          <linearGradient id="array-glass" x1="0" y1="40" x2="250" y2="200" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--color-accent-on-night)" />
            <stop offset=".55" stopColor="var(--color-accent)" />
            <stop offset="1" stopColor="var(--color-accent-hover)" />
          </linearGradient>
        </defs>
        <circle cx="62" cy="24" r="13" fill="var(--color-white)" stroke="none" />
        <path d="M0 41c40-7 74-8 116-4s86 3 128-2 66-4 96 0v155H0z" fill="var(--color-mist)" stroke="none" />
        <Rows of={[rows.c, rows.d1, rows.d2]} fill="var(--color-plaster-hover)" line={line} />
        <Rows of={[rows.a, rows.b]} fill={clean} line={line} />
      </Layer>
      <Layer ground="light" className={s.shaded}>
        <path d={[cell(-6, rows.c), cell(-5, rows.c), cell(1, rows.c), cell(6, rows.c), cell(7, rows.c), cell(-3, rows.d1), cell(-3, rows.d2), cell(-2, rows.d2), cell(3, rows.d1), cell(4, rows.d1), cell(4, rows.d2)].join("")} fill="var(--color-debris-on-dark)" stroke="var(--color-white)" strokeWidth="1" />
      </Layer>
      <Washed ground="light" pass={1} l={0} r={0}>
        <Rows of={[rows.c]} fill={clean} line={line} />
      </Washed>
      <Washed ground="light" pass={2} l={0} r={0}>
        <Rows of={[rows.d1]} fill={clean} line={line} />
      </Washed>
      <Washed ground="light" pass={3} l={0} r={0}>
        <Rows of={[rows.d2]} fill={clean} line={line} />
      </Washed>
      <Flight ground="light" beam={90} tail="M9 6C12 34 60 40 130 44S330 48 420 48" />
    </div>
  );
}

const scenes = { facade: FacadeScene, home: HomeScene, array: ArrayScene } as const;

const glyphs = {
  look: "M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3M3 8h10",
  wash: "M8 2.5c2.6 3 4 5 4 6.8a4 4 0 0 1-8 0c0-1.8 1.4-3.8 4-6.8Z",
  done: "m3.75 8.5 3 3 5.5-6.5",
} as const;

function Glyph({ of, className = "", draw = "" }: { of: keyof typeof glyphs; className?: string; draw?: string }) {
  return (
    <span className={`flex size-8 shrink-0 items-center justify-center rounded-pill ${className}`}>
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={glyphs[of]} pathLength={1} className={draw} />
      </svg>
    </span>
  );
}

function Line({ glyph, text, note, children }: { glyph: ReactNode; text: string; note?: string; children?: ReactNode }) {
  return (
    <span className="flex h-[3.75rem] items-center gap-2.5 px-3.5">
      {glyph}
      <span className="min-w-0 flex-1 text-caption leading-[1.3]">
        <span className="block font-semibold tracking-[-0.01em]">{text}</span>
        {note ? <span className="block text-muted">{note}</span> : null}
      </span>
      {children}
    </span>
  );
}

/**
 * The card: its name and Demo data tag, which never move; the scene; and one line under it that turns, as a
 * reel, from what the drone is doing to what is asked of the visitor to what was recorded. The reel's last
 * line is its first again, so the loop closes without a cut. The still markup is the story's end.
 */
export function HeroStory({ card }: { card: HeroStoryCard }) {
  const Scene = scenes[card.story];
  const done = (drawn: string) => <Line glyph={<Glyph of="done" className="bg-accent text-white" draw={drawn} />} text={card.done.text} note={card.done.note} />;
  return (
    <div data-ui="" data-demo="" role="img" aria-label={`${card.label} Demo data.`} className="relative overflow-hidden rounded-card bg-white text-ink forced-colors:outline forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-[CanvasText]">
      <div className="flex items-start justify-between gap-3 px-3.5 pb-3 pt-3.5">
        <span className="min-w-0">
          <span className="block text-small font-semibold leading-tight tracking-[-0.02em]">{card.title}</span>
          <span className="mt-0.5 block text-caption leading-tight text-muted">{card.sub}</span>
        </span>
        <DemoTag />
      </div>
      <Scene />
      <div className="h-[3.75rem] overflow-hidden">
        <div className={s.reel}>
          {done("")}
          <Line glyph={<Glyph of="look" className="bg-tint text-accent" />} text={card.look.text} note={card.look.note} />
          <Line
            glyph={
              card.story === "home" ? (
                <Glyph of="done" className="bg-tint text-accent" />
              ) : (
                <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-fit-partly-soft">
                  <span className="size-3 rounded-hard bg-debris" />
                </span>
              )
            }
            text={card.found.text}
            note={card.found.note}
          >
            <span className={`${s.press} shrink-0 rounded-pill bg-accent px-3.5 py-2 text-caption font-medium leading-none text-white`}>{card.found.button}</span>
          </Line>
          <span className="flex h-[3.75rem] items-center gap-2.5 px-3.5">
            <Glyph of="wash" className="bg-tint text-accent" />
            <span className="min-w-0 flex-1 text-caption leading-[1.3]">
              <span className="flex justify-between gap-3">
                <span className="font-semibold tracking-[-0.01em]">{card.wash.text}</span>
                <span className="text-muted">{card.wash.value}</span>
              </span>
              <span className="mt-2 block h-1.5 overflow-hidden rounded-pill bg-sunken">
                <span className={`${s.progress} block h-full rounded-pill bg-accent`} />
              </span>
            </span>
          </span>
          {done(s.drawn)}
        </div>
      </div>
      <span aria-hidden="true" className={`${s.pointer} ${card.story === "home" ? s.taps : ""}`}>
        <svg viewBox="0 0 14 19" width="16" height="22" className={`${s.tip} overflow-visible drop-shadow-[0_1px_2px_rgb(17_26_34/0.4)]`}>
          <path d="M1 1v14.2l3.9-3.5 2.6 5.9 2.5-1.1-2.6-5.8h5.3L1 1Z" fill="var(--color-ink)" stroke="#fff" strokeWidth="1.25" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  );
}
