"use client";

import type { CSSProperties, ReactNode } from "react";
import { Drawing, Drone, DRONE_AT, hoseAt, type Ground } from "@/components/drawings/kit";
import kit from "@/components/drawings/kit.module.css";
import s from "./SystemCards.module.css";

// The three settings' posters: an apartment block, a house and a solar field, each seen through a real lens (a point in
// metres in, a point on the card out), with the drawing kit's drone at work in it. Every scene is one box of 384 by
// 700, the whole card at 1440: its picture fills the top, and what runs on below fades to a trace behind the words.

type P3 = readonly [number, number, number];
type P2 = readonly [number, number];
type Lens = (p: P3) => P2;

const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: P3): P3 => {
  const l = Math.hypot(...a);
  return [a[0] / l, a[1] / l, a[2] / l];
};
const r1 = (v: number) => Math.round(v * 10) / 10;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** A camera at `eye` looking at `target`, which lands on (cx, cy). */
function lens(eye: P3, target: P3, focal: number, cx: number, cy: number): Lens {
  const ahead = unit(sub(target, eye));
  const right = unit(cross(ahead, [0, 1, 0]));
  const up = cross(right, ahead);
  return (p) => {
    const d = sub(p, eye);
    const z = dot(d, ahead);
    return [r1(cx + (focal * dot(d, right)) / z), r1(cy - (focal * dot(d, up)) / z)];
  };
}
const line = (at: Lens, ...pts: P3[]) => `M${pts.map((p) => at(p).join(" ")).join("L")}`;
const face = (at: Lens, ...pts: P3[]) => `${line(at, ...pts)}Z`;

/** A flat face by its corner and the corners along and down from it; `cell` and `run` take shares of each side. */
function sheet(at: Lens, o: P3, along: P3, down: P3) {
  const u = sub(along, o);
  const v = sub(down, o);
  const p = (a: number, b: number): P3 => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b];
  return {
    cell: (a0: number, a1: number, b0: number, b1: number) => face(at, p(a0, b0), p(a1, b0), p(a1, b1), p(a0, b1)),
    run: (...pts: P2[]) => line(at, ...pts.map(([a, b]) => p(a, b))),
  };
}

/** Where the trailer stands, in metres: its long axis runs along x or z, its tow bar at the `tow` end of it. */
type Stand = { x: number; y?: number; z: number; along: "x" | "z"; tow: 1 | -1; size?: number };
type Part = (u: number, h: number, v: number) => P3;

/** A point on the trailer (u along it to the tow bar, h up, v across it to the side we see) in the scene's metres. */
const onTrailer = ({ x, y = 0, z, along, tow, size = 1 }: Stand): Part => (u, h, v) => (along === "x" ? [x + tow * u * size, y + h * size, z + v * size] : [x + v * size, y + h * size, z + tow * u * size]);

// The reel, as the kit draws it (Trailer): its middle along and up, its flange, and how far its cheeks stand apart.
const REEL = { u: -0.72, h: 1.14, r: 0.46, half: 0.25 };
/** Where the hose leaves the reel, straight up from its winding. */
const reelOn = (at: Lens, stand: Stand): P2 => at(onTrailer(stand)(REEL.u - 0.3, REEL.h, REEL.half));

/** The kit's trailer in the round, seen from above one side and the end nearer us: the reel, the pump, the
 *  spare batteries and the frame over them, on a bed with one pair of wheels and a tow bar. */
function RoundTrailer({ at, stand }: { at: Lens; stand: Stand }) {
  const on = onTrailer(stand);
  const p = (u: number, h: number, v: number) => on(u, h, v);
  const near = stand.tow; // the end that faces us: the tow bar's (1) or the tail's (-1)
  const ring = (u: number, h: number, v: number, r: number, from = 0, to = 28) => range(to - from + 1).map((i) => p(u + r * Math.cos(((i + from) * Math.PI) / 14), h + r * Math.sin(((i + from) * Math.PI) / 14), v));
  const disc = (u: number, h: number, v: number, r: number) => face(at, ...ring(u, h, v, r).slice(0, -1));
  const box = (u0: number, u1: number, h0: number, h1: number, w: number, shade = true) => {
    const e = near > 0 ? u1 : u0;
    return (
      <>
        <path d={face(at, p(u0, h1, -w), p(u1, h1, -w), p(u1, h1, w), p(u0, h1, w))} />
        <path d={face(at, p(e, h0, -w), p(e, h1, -w), p(e, h1, w), p(e, h0, w))} fill={shade ? "var(--d-shade)" : undefined} />
        <path d={face(at, p(u0, h0, w), p(u1, h0, w), p(u1, h1, w), p(u0, h1, w))} />
      </>
    );
  };
  const post = (u: number, v: number) => line(at, p(u, 0.68, v), p(u, 1.34, v));
  const towBar = (
    <g key="tow">
      <path d={line(at, p(1.15, 0.52, -0.4), p(1.72, 0.42, 0), p(1.15, 0.52, 0.4))} fill="none" strokeWidth="2.5" />
      <path d={line(at, p(1.68, 0.42, 0), p(1.94, 0.42, 0))} fill="none" strokeWidth="4" />
      <path d={line(at, p(1.5, 0.66, 0), p(1.5, 0.12, 0))} fill="none" strokeWidth="2.5" />
      <path d={disc(1.5, 0.09, 0, 0.09)} />
    </g>
  );
  const reel = (
    <g key="reel">
      <path d={disc(REEL.u, REEL.h, -REEL.half, REEL.r)} fill="var(--d-shade)" />
      {/* The hose on the drum, seen between the cheeks. */}
      {[-0.6, -0.2, 0.2, 0.6].map((v) => (
        <path key={v} d={disc(REEL.u, REEL.h, v * REEL.half, 0.32)} fill="var(--d-shade)" stroke="var(--d-water)" strokeWidth="2" />
      ))}
      <path d={disc(REEL.u, REEL.h, REEL.half, REEL.r)} />
      <path d={disc(REEL.u, REEL.h, REEL.half, 0.3) + disc(REEL.u, REEL.h, REEL.half, 0.21)} fill="none" stroke="var(--d-water)" strokeWidth="2" />
      <path d={disc(REEL.u, REEL.h, REEL.half, 0.1)} fill="var(--d-shade)" />
    </g>
  );
  const pump = (
    <g key="pump">
      {box(-0.08, 0.5, 0.68, 1.16, 0.34)}
      <path d={[0.98, 0.9, 0.82].map((h) => line(at, p(0.0, h, 0.34), p(0.2, h, 0.34))).join("")} fill="none" strokeOpacity=".6" strokeWidth="1" />
      <path d={disc(0.35, 0.96, 0.34, 0.09)} fill="var(--d-shade)" />
    </g>
  );
  const batteries = (
    <g key="batteries">
      {box(0.64, 1.0, 0.68, 1.0, 0.34)}
      <path d={[0.73, 0.82, 0.91].map((u) => line(at, p(u, 0.76, 0.34), p(u, 0.91, 0.34))).join("")} fill="none" stroke="var(--d-glow)" strokeWidth="2" />
    </g>
  );
  const load = [reel, pump, batteries];
  return (
    <g stroke="var(--d-line)" fill="var(--d-face)">
      <path d={disc(0.04, 0.25, -0.6, 0.25)} fill="var(--d-shade)" />
      {near < 0 ? towBar : null}
      {box(-1.15, 1.15, 0.38, 0.7, 0.62)}
      <path d={post(-0.2, -0.5) + post(1.08, -0.5)} fill="none" strokeWidth="2" />
      {near > 0 ? load : load.reverse()}
      <path d={post(-0.2, 0.5) + post(1.08, 0.5)} fill="none" strokeWidth="2" />
      <path d={face(at, p(-0.28, 1.34, -0.5), p(1.16, 1.34, -0.5), p(1.16, 1.34, 0.5), p(-0.28, 1.34, 0.5))} fill="none" strokeWidth="2" />
      <path d={line(at, p(0.2, 1.34, -0.5), p(0.2, 1.34, 0.5)) + line(at, p(0.68, 1.34, -0.5), p(0.68, 1.34, 0.5))} fill="none" strokeWidth="1" />
      <path d={face(at, ...ring(0.04, 0.38, 0.62, 0.34, 0, 14))} fill="var(--d-shade)" />
      <path d={disc(0.04, 0.25, 0.66, 0.25)} strokeWidth="2.5" />
      <path d={disc(0.04, 0.25, 0.66, 0.12)} />
      {near > 0 ? towBar : null}
    </g>
  );
}

/** The water: a fan of runs from the nozzle in a faint cone, `reach` units long. */
function Spray({ reach }: { reach: number }) {
  const [x, y] = [DRONE_AT.nozzle[0] - 3, DRONE_AT.nozzle[1] - 1];
  return (
    <g className={s.spray} stroke="var(--d-water)">
      <path d={`M${x} ${y - 5}L${x - reach} ${y - 5 - reach * 0.34}V${y + 5 + reach * 0.34}L${x} ${y + 5}Z`} fill="var(--d-glow)" fillOpacity=".15" stroke="none" />
      {[-0.33, -0.2, -0.07, 0.07, 0.2, 0.33].map((a) => (
        <path key={a} className={kit.jet} d={`M${x} ${r1(y + a * 14)}l${-reach} ${r1(reach * a)}`} strokeOpacity={Math.abs(a) > 0.3 ? 0.6 : 1} />
      ))}
    </g>
  );
}

/** The drone's lance swung down by `aim` degrees, for water that falls on a panel below it (level while the drone
 *  stands on the ground). In the kit's units. */
function LoweredLance({ aim, reach }: { aim: number; reach: number }) {
  return (
    <g className={s.lance} style={{ "--aim": `${-aim}deg` } as CSSProperties} stroke="var(--d-line)">
      <Spray reach={reach} />
      <path d="M-32 27.5h-55" strokeWidth="2.5" />
      <circle cx="-96" cy="29" r="9" fill="var(--d-face)" />
      <circle cx="-96" cy="29" r="5.4" stroke="var(--d-glow)" strokeWidth="2" />
      <path d="M-105 25.5h-4M-105.5 30h-4.5M-104.5 34.5h-4" />
    </g>
  );
}

type Placed = { x: number; y: number; scale: number };

/**
 * The drone at the end of its hose, which comes up from the trailer. It rests at `drone`; its pass starts `wash` away from there, and it lifts off from
 * `pad`, the ground beside the trailer (where the middle of its skids stands, at `small` of its size). The hose is a
 * curve up from the reel at `from` by way of `bend`: it is scaled about the reel by the drone's own move, so its end
 * never leaves the drone, on the ground, on the way up or at work.
 */
function LiftOff({ from, drone, bend, wash, reach, aim, pad, small }: { from: P2; drone: Placed; bend: readonly [P2, P2]; wash: P2; reach: number; aim?: number; pad: P2; small: number }) {
  const to = hoseAt(drone);
  // The hose's end while the drone stands on its pad.
  const low = hoseAt({ x: pad[0], y: pad[1] - DRONE_AT.feet * drone.scale * small, scale: drone.scale * small });
  const lift: P2 = [low[0] - to[0] - wash[0], low[1] - to[1] - wash[1]];
  const share = (d: P2) => [d[0] / (to[0] - from[0]), d[1] / (to[1] - from[1])].map((v) => v.toFixed(4));
  const [kx, ky] = share(wash);
  const [ux, uy] = share(lift);
  const vars = {
    "--reel": `${from[0]}px ${from[1]}px`,
    "--at": `${r1(to[0])}px ${r1(to[1])}px`,
    "--small": small,
    "--kx": kx,
    "--ky": ky,
    "--ux": ux,
    "--uy": uy,
    "--wx": `${wash[0]}px`,
    "--wy": `${wash[1]}px`,
    "--lx": `${r1(lift[0])}px`,
    "--ly": `${r1(lift[1])}px`,
  } as CSSProperties;
  return (
    <g style={vars}>
      <path className={s.paid} d={`M${from.join(" ")}C${bend.map((q) => q.join(" ")).join(" ")} ${r1(to[0])} ${r1(to[1])}`} stroke="var(--d-line)" strokeWidth="2.5" />
      <g className={s.rise} data-pass="">
        <g className={s.near}>
          <g transform={`translate(${drone.x} ${drone.y}) scale(${drone.scale})`}>{aim ? <LoweredLance aim={aim} reach={reach} /> : <Spray reach={reach} />}</g>
          <Drone {...drone} lance={!aim} />
        </g>
      </g>
    </g>
  );
}

/** A pane's place in the order they come clean behind the drone, in twentieths of its pass. */
const after = (i: number) => ({ "--i": i }) as CSSProperties;

/** A scene's two layers in one box: what stands there, fading out behind the words, and the work over it. */
function Scene({ ground, base, children }: { ground: Ground; base: ReactNode; children: ReactNode }) {
  return (
    <>
      <Drawing ground={ground} viewBox="0 0 384 700" className={`${s.scene} ${s.trace}`}>
        {base}
      </Drawing>
      <Drawing ground={ground} viewBox="0 0 384 700" className={s.scene}>
        {children}
      </Drawing>
    </>
  );
}

/* ---- Apartment blocks: a block at night, from across the street ----------------------------------------- */

export function TowerDrawing() {
  const at = lens([25, 11.5, 27], [1.2, 6.2, 1], 420, 172, 176);
  const [W, D, FLOOR, FLOORS, COLS, BAYS] = [8.4, 7, 3, 6, 5, 4];
  const H = FLOOR * FLOORS;
  const front = sheet(at, [W, H, D], [-W, H, D], [W, H - FLOOR, D]);
  const right = sheet(at, [W, H, D], [W, H, -D], [W, H - FLOOR, D]);
  const pane = (f: typeof front, n: number, r: number, c: number) => f.cell(c / n + 0.035, (c + 1) / n - 0.035, r + 0.2, r + 0.86);
  const slabs = (f: typeof front) => range(FLOORS - 1).map((i) => f.run([0, i + 1], [1, i + 1])).join("");
  // A balcony to every second bay of the front, floor by floor.
  const balcony = (r: number, c: number) => {
    const [x0, x1] = [W - (c / COLS) * 2 * W - 0.25, W - ((c + 1) / COLS) * 2 * W + 0.25];
    const y = H - (r + 1) * FLOOR + 0.12;
    return face(at, [x0, y + 1, D + 1.1], [x1, y + 1, D + 1.1], [x1, y, D + 1.1], [x0, y, D + 1.1]) + face(at, [x0, y + 1, D + 1.1], [x0, y + 1, D], [x0, y, D], [x0, y, D + 1.1]);
  };
  const stand: Stand = { x: 11.7, z: 11.3, along: "x", tow: 1, size: 1.6 };
  const reel = reelOn(at, stand);
  return (
    <Scene
      ground="night"
      base={
        <>
          <circle cx="292" cy="96" r="104" fill="var(--color-accent-on-night)" fillOpacity=".5" />
          <path d={range(9).map((i) => line(at, [-14, 0, 8 + i * 2.6], [22, 0, 8 + i * 2.6])).join("") + range(11).map((i) => line(at, [-10 + i * 3, 0, 7], [-10 + i * 3, 0, 28])).join("")} stroke="var(--d-soft)" strokeWidth="1" />
          <path d={face(at, [W, H, D], [W, H, -D], [W, 0, -D], [W, 0, D])} fill="var(--d-shade)" stroke="var(--d-line)" />
          <path d={face(at, [W, H, D], [-W, H, D], [-W, 0, D], [W, 0, D])} fill="var(--d-shade)" stroke="var(--d-line)" />
          <path d={slabs(front) + slabs(right)} stroke="var(--d-line)" />
          <path d={range(FLOORS).flatMap((r) => [...range(COLS).map((c) => pane(front, COLS, r, c)), ...range(BAYS).map((c) => pane(right, BAYS, r, c))]).join("")} fill="var(--d-dull)" />
          {range(FLOORS).flatMap((r) => range(BAYS).map((c) => <path key={`${r}${c}`} className={s.clean} style={after(r * 2.8 + (r % 2 ? BAYS - 1 - c : c) * 0.6)} d={pane(right, BAYS, r, c)} fill="var(--d-glass)" />))}
          <path d={range(FLOORS - 1).flatMap((r) => [1, 3].map((c) => balcony(r, c))).join("")} fill="var(--d-face)" stroke="var(--d-line)" strokeWidth="1.2" />
          <path d={face(at, [W + 0.3, H + 0.7, D + 0.3], [W + 0.3, H + 0.7, -D - 0.3], [W + 0.3, H, -D - 0.3], [W + 0.3, H, D + 0.3]) + face(at, [W + 0.3, H + 0.7, D + 0.3], [-W - 0.3, H + 0.7, D + 0.3], [-W - 0.3, H, D + 0.3], [W + 0.3, H, D + 0.3])} fill="var(--d-face)" stroke="var(--d-line)" />
        </>
      }
    >
      <RoundTrailer at={at} stand={stand} />
      <LiftOff from={reel} drone={{ x: 298, y: 152, scale: 0.56 }} bend={[[reel[0], reel[1] - 50], [326, 226]]} wash={[0, -54]} reach={54} pad={[140, 306]} small={0.7} />
    </Scene>
  );
}

/* ---- Homes: a gabled house on its patio, from the garden ---------------------------------------------- */

export function HouseDrawing() {
  const at = lens([12, 8.2, 14], [-0.7, 1.7, 0.6], 590, 176, 178);
  const [D, L, H, R, E] = [3.5, 12, 2.8, 5.9, 0.55];
  const eave = H - ((R - H) / D) * E;
  const roof = sheet(at, [-0.8, R, 0], [-9.8, R, 0], [-0.8, eave, D + E]);
  const doors = sheet(at, [0, 2.45, 2.7], [0, 2.45, -2.7], [0, 0, 2.7]);
  const wall = sheet(at, [0, H, D], [-L, H, D], [0, 0, D]);
  const stand: Stand = { x: 4.3, z: 2.7, along: "x", tow: 1, size: 1.3 };
  const reel = reelOn(at, stand);
  return (
    <Scene
      ground="accent"
      base={
        <>
          <circle cx="250" cy="112" r="118" fill="var(--color-accent-on-night)" />
          <path d={range(9).map((i) => line(at, [0, 0, -5 + i * 1.7], [11, 0, -5 + i * 1.7])).join("") + range(8).map((i) => line(at, [i * 1.7, 0, -5], [i * 1.7, 0, 8.6])).join("")} stroke="var(--d-soft)" strokeWidth="1" />
          <path d={face(at, [0, 0, D], [-L, 0, D], [-L, H, D], [0, H, D]) + face(at, [0, 0, D], [0, 0, -D], [0, H, -D], [0, R, 0], [0, H, D])} fill="var(--d-face)" stroke="var(--d-line)" />
          <path d={range(3).map((c) => wall.cell(0.12 + c * 0.3, 0.32 + c * 0.3, 0.26, 0.72)).join("")} fill="var(--d-glass)" stroke="var(--d-line)" />
          <path d={`M${range(20).map((i) => at([0, 4.35 + 0.42 * Math.cos((i * Math.PI) / 10), 0.42 * Math.sin((i * Math.PI) / 10)]).join(" ")).join("L")}Z`} fill="var(--d-glass)" stroke="var(--d-line)" />
          <path d={range(4).map((c) => doors.cell(c / 4 + 0.012, (c + 1) / 4 - 0.012, 0, 1)).join("")} fill="var(--d-dull)" />
          {range(4).map((c) => <path key={c} className={c > 0 ? s.clean : undefined} style={c > 0 ? after((3 - c) * 4.5 + 2) : undefined} d={doors.cell(c / 4 + 0.012, (c + 1) / 4 - 0.012, 0, 1)} fill={c > 0 ? "var(--d-glass)" : "none"} stroke="var(--d-line)" />)}
          <path d={face(at, [E, R, 0], [E, eave, -D - E], [E, eave - 0.2, -D - E], [E, R - 0.24, 0])} fill="var(--d-face)" stroke="var(--d-line)" />
          <path d={face(at, [E, R, 0], [E, eave, D + E], [-L, eave, D + E], [-L, R, 0])} fill="var(--d-face)" stroke="var(--d-line)" />
          <path d={range(10).map((i) => roof.cell((i % 5) / 5 + 0.008, ((i % 5) + 1) / 5 - 0.008, 0.13 + (i > 4 ? 0.36 : 0), 0.47 + (i > 4 ? 0.36 : 0))).join("")} fill="var(--d-glass)" stroke="var(--d-line)" />
        </>
      }
    >
      <RoundTrailer at={at} stand={stand} />
      <LiftOff from={reel} drone={{ x: 289, y: 140, scale: 0.62 }} bend={[[reel[0], reel[1] - 50], [318, 214]]} wash={[34, -16]} reach={62} pad={[118, 330]} small={0.75} />
    </Scene>
  );
}

/* ---- Solar: a field to the horizon --------------------------------------------------------------------- */

export function FieldDrawing() {
  const at = lens([9, 6.2, 5.4], [-1.6, 1.2, -2.2], 400, 192, 216);
  const [LOW, HIGH, DEEP, PANEL, N, GAP, ROW] = [0.75, 2.35, 2.9, 1.5, 6, 0.25, 5.4];
  const span = PANEL * N + GAP;
  const table = (row: number, k: number) => sheet(at, [k * span, HIGH, -row * ROW - DEEP], [k * span + PANEL * N, HIGH, -row * ROW - DEEP], [k * span, LOW, -row * ROW]);
  const legs = (row: number, k: number) => [1.2, PANEL * N - 1.2].map((x) => line(at, [k * span + x, 0, -row * ROW - 1], [k * span + x, LOW + 0.5, -row * ROW - 1])).join("");
  const seams = (t: ReturnType<typeof table>) => range(N - 1).map((j) => t.run([(j + 1) / N, 0], [(j + 1) / N, 1])).join("") + t.run([0, 0.5], [1, 0.5]);
  const row = (i: number) => range(i > 4 ? 9 : 7).map((k) => k - (i > 4 ? 6 : 5)).filter((k) => k * span + PANEL * N <= 9 + i * 3);
  const near = table(0, 0);
  const next = table(0, -1);
  const stand: Stand = { x: -0.7, z: 2.3, along: "x", tow: -1, size: 1.35 };
  const reel = reelOn(at, stand);
  return (
    <Scene
      ground="light"
      base={
        <>
          <circle cx="118" cy="84" r="66" fill="var(--color-sky)" />
          <path d={`M-20 ${at([-4e4, 0, -3e4])[1]}H404`} stroke="var(--d-soft)" strokeWidth="1" />
          {range(9).map((n) => {
            const i = 8 - n;
            const tables = row(i).map((k) => table(i, k));
            return (
              <g key={i} stroke="var(--d-line)">
                {i < 4 ? <path d={row(i).map((k) => legs(i, k)).join("")} /> : null}
                <path d={tables.map((t) => t.cell(0, 1, 0, 1)).join("")} fill={i ? "var(--d-glass)" : "var(--d-dull)"} strokeWidth={i < 3 ? 1.5 : 1.2} />
                {i === 0 ? range(N + 1).map((j) => <path key={j} className={s.clean} style={after((N - j) * 2.2)} d={j ? near.cell((j - 1) / N, j / N, 0, 1) : next.cell(1 - 1 / N, 1, 0, 1)} fill="var(--d-glass)" />) : null}
                {i < 6 ? <path d={tables.map(seams).join("")} strokeWidth=".9" strokeOpacity=".65" /> : null}
              </g>
            );
          })}
        </>
      }
    >
      <RoundTrailer at={at} stand={stand} />
      <LiftOff from={reel} drone={{ x: 262, y: 116, scale: 0.68 }} bend={[[reel[0], reel[1] - 40], [300, 290]]} wash={[52, 22]} reach={64} aim={46} pad={[200, 338]} small={0.7} />
    </Scene>
  );
}
