"use client";

import type { CSSProperties, ReactNode } from "react";
import { Drawing, Facade, Drone, House, Trailer, hoseAt, hosePath, nozzleAt, reelAt, type Ground } from "@/components/drawings/kit";
import s from "./Notes.module.css";

/** A list's index as the `--i` its motion waits on. */
const wait = (i: number) => ({ "--i": i }) as CSSProperties;

/* ── The ten years, as columns of panes ─────────────────────────────────────────────────────────────── */

/**
 * The calculator's sum as its method, never data: ten columns of panes, each year the one before raised a
 * little. The panes that match year one are bright, the panes the increase adds are paler, and year one's level
 * runs across. `standing` sets its ground line on the foot of its box. No drone: Lienry stands nowhere in the sum, as the note says.
 */
export function YearsArt({ ground = "accent", standing = false, className = "" }: { ground?: Ground; standing?: boolean; className?: string }) {
  const light = ground === "light";
  const W = 31;
  const P = 13.5;
  const foot = 338;
  const rows = [5, 5.6, 6.4, 7.3, 8.4, 9.4, 10.6, 12.4, 13.8, 15.8];
  return (
    <Drawing ground={ground} viewBox={standing ? "0 0 440 348" : "0 0 440 400"} preserveAspectRatio={standing ? "xMidYMax slice" : "xMidYMid slice"} className={className}>
      {rows.map((n, i) => {
        const x = 31 + i * 38.4;
        return (
          <g key={i} stroke="none">
            {Array.from({ length: Math.ceil(n) }, (_, r) => {
              const h = Math.min(1, n - r) * P - 2;
              return [0, 1].map((c) => <rect key={`${r}-${c}`} x={x + (c * W) / 2} y={+(foot - r * P - h - 1).toFixed(2)} width={W / 2 - 2} height={+h.toFixed(2)} rx="1" fill={r < 5 ? (light ? "var(--d-line)" : "var(--d-glow)") : light ? "var(--d-water)" : "var(--d-glass)"} fillOpacity={r < 5 ? 0.94 : light ? 0.6 : 0.85} />);
            })}
          </g>
        );
      })}
      <path d={`M20 ${foot - 5 * P - 0.5}h400`} stroke="var(--d-line)" strokeDasharray="1 6" />
      <path d={`M-40 ${foot}h520`} strokeWidth="2" stroke="var(--d-line)" />
    </Drawing>
  );
}

/* ── The index's head ───────────────────────────────────────────────────────────────────────────────── */

const PAGE = { x: 34, y: 26, w: 236, h: 318 };

/** The page's lines: a title, a small solar row, and the text, in the ink its state gives. */
function PageLines({ on }: { on: boolean }) {
  const { x, y } = PAGE;
  const ink = on ? "var(--d-line)" : "var(--d-soft)";
  return (
    <g stroke={ink} strokeOpacity={on ? 1 : 0.55}>
      <path d={`M${x + 26} ${y + 34}h148M${x + 26} ${y + 52}h96`} strokeWidth="5" />
      {Array.from({ length: 10 }, (_, i) => {
        const h = 26 + i * 4 + i * i * 0.35;
        return <rect key={i} x={x + 26 + i * 18.6} y={y + 158 - h} width="13" height={h} rx="1.5" stroke="none" fillOpacity={on && i ? 0.62 : 1} fill={on ? (i ? "var(--d-water)" : "var(--d-glow)") : "var(--d-dull)"} />;
      })}
      <path d={`M${x + 26} ${y + 162}h184`} />
      <path d={`M${x + 26} ${y + 190}h184M${x + 26} ${y + 208}h170M${x + 26} ${y + 226}h178M${x + 26} ${y + 244}h110M${x + 26} ${y + 270}h184M${x + 26} ${y + 288}h132`} strokeWidth="2.5" strokeOpacity={on ? 0.75 : 0.45} />
    </g>
  );
}

/**
 * The index's picture: a page under a film of dust, and the drone coming down beside it on its hose, washing it from
 * the top until its lines read. It plays once on load and stands washed without motion.
 */
export function PageWash({ className = "" }: { className?: string }) {
  const { x, y, w, h } = PAGE;
  const drone = { x: 416, y: 250, scale: 0.86 } as const;
  const [nx, ny] = nozzleAt(drone);
  const from = hoseAt(drone);
  // It runs on past its bend, so its end stays behind the card while the drone is still high.
  const hose = `${hosePath([from[0] + 40, from[1] + 330], from, 96)}M${from[0] + 40} ${from[1] + 330}v250`;
  return (
    <Drawing ground="night" viewBox="0 0 580 400" className={className} style={{ "--drop": `${h}px`, "--lift": `${-(ny - y - 12)}px`, overflow: "visible" } as CSSProperties}>
      {/* The notes under it. */}
      <rect x={x} y={y} width={w} height={h} rx="6" fill="var(--color-night)" stroke="var(--d-soft)" strokeOpacity=".6" transform={`rotate(-7 ${x + w / 2} ${y + h})`} />
      <rect x={x} y={y} width={w} height={h} rx="6" fill="var(--color-ink-raised)" stroke="var(--d-soft)" transform={`rotate(-3.5 ${x + w / 2} ${y + h})`} />
      {/* The page as it was. */}
      <rect x={x} y={y} width={w} height={h} rx="6" fill="var(--color-ink-raised)" stroke="var(--d-soft)" />
      <PageLines on={false} />
      {/* The page washed, cut to where the water has reached. */}
      <g className={s.washed}>
        <rect x={x} y={y} width={w} height={h} rx="6" fill="var(--color-accent)" stroke="var(--d-line)" />
        <path d={`M${x + 1} ${y + h * 0.62}L${x + w * 0.72} ${y + 1}h34L${x + 1} ${y + h * 0.78}z`} fill="var(--color-white)" fillOpacity=".07" stroke="none" />
        <PageLines on />
      </g>
      <g className={s.front} stroke="var(--color-white)">
        <path d={`M${x} ${y}q15 5 30 1t30 1 30 0 30 1 30-1 30 1 30-1 26-1`} strokeWidth="2.5" />
      </g>
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} className={s.drip} style={wait(i)} d={`M${x + 34 + i * 42} ${y + 40 + i * 48}v14`} stroke="var(--color-white)" strokeWidth="2" opacity="0" />
      ))}
      {/* The hose runs down behind the card below; the drone comes down with it. */}
      <g className={s.run}>
        <path d={hose} stroke="var(--d-soft)" strokeWidth="5" />
        <path d={hose} stroke="var(--d-water)" strokeWidth="1.5" strokeDasharray="10 9" />
        <Drone {...drone} spray reach={(nx - (x + w)) / drone.scale + 6} />
      </g>
    </Drawing>
  );
}

/* ── A figure's tile ────────────────────────────────────────────────────────────────────────────────── */

const TILE = "0 0 282 214";
/** A hundred things ten to a row, counted from the bottom left as dust gathers. */
const hundred = Array.from({ length: 100 }, (_, i) => ({ i, c: i % 10, r: 9 - Math.floor(i / 10) }));

/** A hundred solar panes. `from` of them are dusted, and the paler ones run on to `to`: the study's range. */
function Panes({ from, to }: { from: number; to: number }) {
  return (
    <Drawing ground="night" viewBox={TILE}>
      <rect x="13" y="13" width="256" height="188" rx="3" stroke="var(--d-soft)" />
      {hundred.map(({ i, c, r }) => {
        const x = 18.5 + c * 24.6;
        const y = 18.5 + r * 17.8;
        return (
          <g key={i} stroke="none">
            <rect x={x} y={y} width="22.6" height="15.8" rx="1" fill="var(--color-accent-on-night)" fillOpacity={0.62 + (9 - r) * 0.035} />
            <path d={`M${x} ${y + 15.8}L${x + 9} ${y}h5L${x + 5} ${y + 15.8}z`} fill="var(--color-white)" fillOpacity=".09" />
            {i < to ? (
              <g className={s.dust} style={wait(i)}>
                <rect x={x} y={y} width="22.6" height="15.8" rx="1" fill="var(--color-night)" />
                <rect x={x} y={y} width="22.6" height="15.8" rx="1" fill="var(--d-mark)" fillOpacity={i < from ? 1 : 0.45} />
              </g>
            ) : null}
            {i < to ? <path className={s.speck} style={wait(i)} d={`M${x + 11} ${y + 5}h.01`} stroke="var(--d-mark)" strokeWidth="4" /> : null}
          </g>
        );
      })}
    </Drawing>
  );
}

/** A hundred homes; `share` of them lit, the last one by its part. */
function Homes({ share }: { share: number }) {
  const home = "M0 7 8.5 0 17 7v9H0z";
  return (
    <Drawing ground="night" viewBox={TILE}>
      {hundred.map(({ i, c, r }) => {
        const part = Math.max(0, Math.min(1, share - i));
        return (
          <g key={i} transform={`translate(${19.5 + c * 25.1} ${12.5 + r * 19.2})`} stroke="none">
            <path d={home} fill="var(--color-ink-hover)" fillOpacity=".75" />
            {part ? <path className={s.lit} style={{ ...wait(i), clipPath: part < 1 ? `inset(0 ${(1 - part) * 100}% 0 0)` : undefined }} d={home} fill="var(--color-accent-on-dark)" /> : null}
          </g>
        );
      })}
    </Drawing>
  );
}

/** Three homes, the near one with its roof of panels lit. */
function OneInThree() {
  return (
    <Drawing ground="night" viewBox={TILE}>
      <g opacity=".55">
        <path d="M0 93.500h282" stroke="var(--d-soft)" />
        <House x={74} y={93} scale={0.4} glass={false} panel={() => "off"} />
        <House x={212} y={93} scale={0.4} glass={false} panel={() => "off"} />
      </g>
      <path d="M0 194h282" stroke="var(--d-line)" />
      <g transform="translate(153 194)">
        <House scale={0.62} glass={false} panel={() => "off"} />
        <g className={s.lit} style={wait(4)}>
          <House scale={0.62} />
        </g>
      </g>
    </Drawing>
  );
}

/** Money, worldwide, for a year: the globe with its arrays turned to the sun. */
function World() {
  const row = (a: number) => <path key={a} transform={`rotate(${a} 141 226)`} d="M127 90.500h24l4-13h-24zM139 90.500v-13M134 97v-6.500M146 97v-6.5" fill="var(--color-accent-on-night)" stroke="var(--d-line)" />;
  return (
    <Drawing ground="night" viewBox={TILE}>
      <circle cx="141" cy="226" r="129" fill="var(--color-accent)" fillOpacity=".5" stroke="var(--d-line)" />
      <path d="M141 97v140M12 226c0-20 60-34 129-34s129 14 129 34M31 158c18-13 60-20 110-20s92 7 110 20" stroke="var(--d-soft)" />
      <path d="M141 97c-38 24-62 72-64 130M141 97c38 24 62 72 64 130" stroke="var(--d-soft)" />
      {[-48, -24, 0, 24, 48].map(row)}
      <g className={s.lit} style={wait(6)} stroke="var(--color-white)">
        <circle cx="232" cy="42" r="13" />
        <path d="M232 21v-6M232 69v-6M211 42h-6M259 42h-6M217 27l-4.2-4.200M251 61.2 246.8 57M217 57l-4.2 4.200M251 22.8 246.8 27" />
      </g>
    </Drawing>
  );
}

/** The fit check's picture: a building half washed, our trailer beside it. */
export function FitArt() {
  const drone = { x: 262, y: 128, scale: 0.6 } as const;
  const to = hoseAt(drone);
  const trailer = { x: 288, y: 286, scale: 0.94 } as const;
  return (
    <Drawing ground="light" viewBox="0 0 400 296" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
      <path d="M-200 286h800" stroke="var(--d-line)" strokeWidth="2" />
      <Facade x={30} y={-40} w={128} h={326} cols={4} rows={10} pane={(r, c) => (r < 5 || (r === 5 && c > 1) ? "glass" : "dull")} floors />
      <path d={hosePath(reelAt(trailer), to, 24)} stroke="var(--d-soft)" strokeWidth="4" />
      <path d={hosePath(reelAt(trailer), to, 24)} stroke="var(--d-water)" strokeDasharray="7 6" />
      <Drone {...drone} spray reach={56} />
      <Trailer {...trailer} load="out" />
    </Drawing>
  );
}

/** What each study or count looks like, by its stat. */
const tiles: Record<string, ReactNode> = {
  "iea-soiling": <Panes from={4} to={7} />,
  "unsw-soiling": <Panes from={8} to={9} />,
  "joule-soiling": <World />,
  "cer-rooftop": <OneInThree />,
  "abs-renting": <Homes share={30.6} />,
};

/** A cited figure's drawing. Client drawings, like every large one: their lines are sent once, in the HTML. */
export function FigureArt({ stat }: { stat: string }) {
  return tiles[stat] ?? null;
}
