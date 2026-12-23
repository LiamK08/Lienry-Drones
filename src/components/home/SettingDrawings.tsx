import type { CSSProperties, ReactNode } from "react";
import { Drawing, H1, H1_AT, Tap, hoseAt, type Ground } from "@/components/drawings/kit";
import kit from "@/components/drawings/kit.module.css";
import s from "./SystemCards.module.css";

// The three settings' posters: a tower, a house and a solar field, each seen through a real lens (a point in
// metres in, a point on the card out), with the drawing kit's H1 at work in it. Every scene is one box of 384 by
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

/** The dock in the round, open: its box, the lit bay and the two lids standing up. */
function OpenDock({ at, x, y = 0, z, w, d, h, lid }: { at: Lens; x: number; y?: number; z: number; w: number; d: number; h: number; lid: number }) {
  const [l, r, b, f, t] = [x - w / 2, x + w / 2, z - d / 2, z + d / 2, y + h];
  const lean = lid * 0.26;
  const front = sheet(at, [l, t, f], [r, t, f], [l, y, f]);
  const side = sheet(at, [r, t, f], [r, t, b], [r, y, f]);
  return (
    <g stroke="var(--d-line)" fill="var(--d-face)">
      <path d={face(at, [l, t, b], [r, t, b], [r, t + h * 0.45, b], [l, t + h * 0.45, b])} />
      <path d={face(at, [l, t, f], [l, t, b], [l - lean, t + lid, b], [l - lean, t + lid, f])} />
      <path d={face(at, [l, t, f], [r, t, f], [r, t, b], [l, t, b])} />
      <path d={face(at, [l, t, f], [r, t, f], [r, t, b], [l, t, b])} fill="var(--d-glow)" fillOpacity=".34" stroke="none" />
      <path d={face(at, [r, y, f], [r, y, b], [r, t, b], [r, t, f])} fill="var(--d-shade)" />
      <path d={face(at, [l, y, f], [r, y, f], [r, t, f], [l, t, f])} />
      <path d={`${front.cell(0.06, 0.47, 0.34, 0.84)}${front.cell(0.53, 0.94, 0.34, 0.84)}`} fill="var(--d-shade)" strokeWidth="1" />
      <path d={side.run([0.12, 0.5], [0.88, 0.5]) + side.run([0.12, 0.68], [0.88, 0.68])} strokeWidth="1" strokeOpacity=".5" />
      <path d={line(at, [l, t, f], [r, t, f], [r, t, b])} stroke="var(--d-glow)" strokeWidth="2.5" />
      <path d={face(at, [r, t, f], [r, t, b], [r + lean, t + lid, b], [r + lean, t + lid, f])} />
    </g>
  );
}

/** The water: a fan of runs from the nozzle in a faint cone, `reach` units long. */
function Spray({ reach }: { reach: number }) {
  const [x, y] = [H1_AT.nozzle[0] - 3, H1_AT.nozzle[1] - 1];
  return (
    <g className={s.spray} stroke="var(--d-water)">
      <path d={`M${x} ${y - 5}L${x - reach} ${y - 5 - reach * 0.34}V${y + 5 + reach * 0.34}L${x} ${y + 5}Z`} fill="var(--d-glow)" fillOpacity=".15" stroke="none" />
      {[-0.33, -0.2, -0.07, 0.07, 0.2, 0.33].map((a) => (
        <path key={a} className={kit.jet} d={`M${x} ${r1(y + a * 14)}l${-reach} ${r1(reach * a)}`} strokeOpacity={Math.abs(a) > 0.3 ? 0.6 : 1} />
      ))}
    </g>
  );
}

/** The H1's lance swung down by `aim` degrees, for water that falls on a panel below it. In the kit's units. */
function LoweredLance({ aim, reach }: { aim: number; reach: number }) {
  return (
    <g transform={`rotate(${-aim} -31 27)`} stroke="var(--d-line)">
      <Spray reach={reach} />
      <path d="M-32 27.5h-55" strokeWidth="2.5" />
      <circle cx="-96" cy="29" r="9" fill="var(--d-face)" />
      <circle cx="-96" cy="29" r="5.4" stroke="var(--d-glow)" strokeWidth="2" />
      <path d="M-105 25.5h-4M-105.5 30h-4.5M-104.5 34.5h-4" />
    </g>
  );
}

/**
 * Light on the washed glass, cut to its panes (`panes`, one path): two bands of sky that lie across them, and the
 * wet patch where the water lands, which moves with the drone.
 */
function Shine({ id, panes, bands, wet: [x, y, rx, ry] }: { id: string; panes: string; bands: string; wet: readonly [number, number, number, number] }) {
  return (
    <g>
      <clipPath id={`${id}-panes`}>
        <path d={panes} />
      </clipPath>
      <radialGradient id={`${id}-wet`}>
        <stop offset="0" stopColor="var(--d-glow)" stopOpacity=".85" />
        <stop offset=".45" stopColor="var(--d-glow)" stopOpacity=".38" />
        <stop offset="1" stopColor="var(--d-glow)" stopOpacity="0" />
      </radialGradient>
      <g clipPath={`url(#${id}-panes)`}>
        <path className={s.bands} d={bands} fill="var(--color-white)" fillOpacity=".16" />
        <g className={s.pass}>
          <ellipse className={s.wet} cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id}-wet)`} />
        </g>
      </g>
    </g>
  );
}

type Placed = { x: number; y: number; scale: number };

/**
 * The drone at the end of its hose. It rests at `drone`; its pass starts `wash` away from there. The hose is a curve
 * from `from` (the dock's bay) by way of `bend`: scaled about the dock by the drone's own move, its end never leaves
 * the drone. `fly` is the same curve to the start of the pass, for the drone's way out of the dock.
 */
function Flight({ from, drone, bend, wash, reach, aim }: { from: P2; drone: Placed; bend: readonly [P2, P2]; wash: P2; reach: number; aim?: number }) {
  const to = hoseAt(drone);
  const start: P2 = [r1(to[0] + wash[0]), r1(to[1] + wash[1])];
  const k: P2 = [(start[0] - from[0]) / (to[0] - from[0]), (start[1] - from[1]) / (to[1] - from[1])];
  const pull = (p: P2): P2 => [r1(from[0] + (p[0] - from[0]) * k[0]), r1(from[1] + (p[1] - from[1]) * k[1])];
  const curve = (...p: P2[]) => `M${p[0].join(" ")}C${p.slice(1).map((q) => q.join(" ")).join(" ")}`;
  const way = [from, pull(bend[0]), pull(bend[1]), start];
  const vars = {
    "--dock": `${from[0]}px ${from[1]}px`,
    "--at": `${r1(to[0])}px ${r1(to[1])}px`,
    "--kx": k[0].toFixed(4),
    "--ky": k[1].toFixed(4),
    "--wx": `${wash[0]}px`,
    "--wy": `${wash[1]}px`,
    "--way": `path("${curve(...way.map((p): P2 => [r1(p[0] - start[0]), r1(p[1] - start[1])]))}")`,
  } as CSSProperties;
  return (
    <g style={vars}>
      <g stroke="var(--d-line)" strokeWidth="2.5">
        <path className={s.hose} d={curve(from, ...bend, [r1(to[0]), r1(to[1])])} />
        <path className={s.payout} d={curve(...way)} pathLength={1} />
      </g>
      <g className={s.pass} data-pass="">
        <g className={s.fly}>
          <g className={s.grow}>
            <g transform={`translate(${drone.x} ${drone.y}) scale(${drone.scale})`}>{aim ? <LoweredLance aim={aim} reach={reach} /> : <Spray reach={reach} />}</g>
            <H1 {...drone} lance={!aim} />
          </g>
        </g>
      </g>
    </g>
  );
}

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

/* ---- Commercial: a tower at night, from above its roof ------------------------------------------------ */

export function TowerDrawing() {
  const at = lens([34, 17, 40], [7, -10, 0], 640, 176, 236);
  const [W, FLOOR, COLS, DEEP] = [12, 4, 6, 92];
  const front = sheet(at, [W, -1.5, W], [-W, -1.5, W], [W, -1.5 - FLOOR, W]);
  const right = sheet(at, [W, -1.5, W], [W, -1.5, -W], [W, -1.5 - FLOOR, W]);
  const pane = (f: typeof front, r: number, c: number) => f.cell(c / COLS + 0.012, (c + 1) / COLS - 0.012, r + 0.07, r + 0.9);
  const grid = (f: typeof front) => range(14).map((i) => f.run([0, i + 9], [1, i + 9])).join("") + range(COLS - 1).map((c) => f.run([(c + 1) / COLS, 9], [(c + 1) / COLS, 22])).join("");
  const dock = at([3, 2.4, 2]);
  return (
    <Scene
      ground="night"
      base={
        <>
          <path d={face(at, [W, 0, W], [W, 0, -W], [W, -DEEP, -W], [W, -DEEP, W])} fill="var(--d-shade)" stroke="var(--d-line)" />
          <path d={face(at, [W, 0, W], [-W, 0, W], [-W, -DEEP, W], [W, -DEEP, W])} fill="var(--d-shade)" stroke="var(--d-line)" />
          <path d={grid(front) + grid(right)} stroke="var(--d-line)" />
          <path d={range(9).flatMap((r) => range(COLS).flatMap((c) => (r > 3 ? [pane(front, r, c), pane(right, r, c)] : [pane(front, r, c), pane(right, r, c)]))).join("")} fill="var(--d-dull)" />
          {range(4).flatMap((r) => range(COLS).map((c) => <path key={`${r}${c}`} d={pane(right, r, c)} fill="var(--d-glass)" />))}
          <path d={face(at, [W, 0, W], [W, 0, -W], [-W, 0, -W], [-W, 0, W])} fill="var(--d-face)" stroke="var(--d-line)" />
          <path d={face(at, [W - 1, 0, W - 1], [W - 1, 0, 1 - W], [1 - W, 0, 1 - W], [1 - W, 0, W - 1])} stroke="var(--d-soft)" strokeWidth="1" />
        </>
      }
    >
      <OpenDock at={at} x={3} z={2} w={8.6} d={6.6} h={2.6} lid={4.6} />
      <Flight from={dock} drone={{ x: 283, y: 246, scale: 0.66 }} bend={[[dock[0] + 6, 20], [288, 10]]} wash={[0, -62]} reach={66} />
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
  const stand: P3 = [4.7, 0, 2.5];
  const dock = at([stand[0], 0.8, stand[2]]);
  const tap = at([1.5, 0, 3.7]);
  const inlet = at([stand[0] - 1.15, 0.2, stand[2] + 0.5]);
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
          {range(4).map((c) => <path key={c} d={doors.cell(c / 4 + 0.012, (c + 1) / 4 - 0.012, 0, 1)} fill={c > 0 ? "var(--d-glass)" : "none"} stroke="var(--d-line)" />)}
          <path d={face(at, [E, R, 0], [E, eave, -D - E], [E, eave - 0.2, -D - E], [E, R - 0.24, 0])} fill="var(--d-face)" stroke="var(--d-line)" />
          <path d={face(at, [E, R, 0], [E, eave, D + E], [-L, eave, D + E], [-L, R, 0])} fill="var(--d-face)" stroke="var(--d-line)" />
          <path d={range(10).map((i) => roof.cell((i % 5) / 5 + 0.008, ((i % 5) + 1) / 5 - 0.008, 0.13 + (i > 4 ? 0.36 : 0), 0.47 + (i > 4 ? 0.36 : 0))).join("")} fill="var(--d-glass)" stroke="var(--d-line)" />
        </>
      }
    >
      <path d={`M${tap[0] + 15} ${tap[1] - 18}C${tap[0] + 15} ${tap[1] + 14} ${inlet[0] - 14} ${inlet[1] + 6} ${inlet[0]} ${inlet[1]}`} stroke="var(--d-line)" strokeOpacity=".8" />
      <Tap x={tap[0]} y={tap[1]} />
      <OpenDock at={at} x={stand[0]} z={stand[2]} w={2.3} d={1.8} h={0.78} lid={1.35} />
      <Flight from={dock} drone={{ x: 289, y: 140, scale: 0.62 }} bend={[[dock[0], dock[1] - 64], [326, 214]]} wash={[34, -16]} reach={62} />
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
  const row = (i: number) => range(i > 4 ? 9 : 7).map((k) => k - (i > 4 ? 6 : 5)).filter((k) => k * span + PANEL * N < 9 + i * 3);
  const near = table(0, 0);
  const next = table(0, -1);
  const stand: P3 = [-0.6, 0, 2.6];
  const dock = at([stand[0], 0.9, stand[2]]);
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
                {i === 0 ? <path d={near.cell(0, 1, 0, 1) + next.cell(5 / 6, 1, 0, 1)} fill="var(--d-glass)" /> : null}
                {i < 6 ? <path d={tables.map(seams).join("")} strokeWidth=".9" strokeOpacity=".65" /> : null}
              </g>
            );
          })}
        </>
      }
    >
      <OpenDock at={at} x={stand[0]} z={stand[2]} w={2.2} d={1.7} h={0.8} lid={1.3} />
      <Flight from={dock} drone={{ x: 262, y: 116, scale: 0.68 }} bend={[[dock[0] + 40, dock[1] + 60], [300, 300]]} wash={[52, 22]} reach={64} aim={46} />
    </Scene>
  );
}
