import type { CSSProperties, ReactNode } from "react";
import { DemoTag } from "@/components/ui/DemoTag";
import { project, solarZones, zones } from "@/content/software";
import s from "./ExpandCards.module.css";

// The coded screens on the reason cards, each its own small instrument: a facade washed floor by floor, the
// scan week, one pressure dial, the home app and a clean's record. A screen is still markup; its motion is a
// nine-second CSS timeline (the module's "The coded screens"), so a pause holds every part where it is, and
// without a script each stands finished. Demo data throughout, and one image to assistive technology.

export type StoryId = "shield" | "repeat" | "sliders" | "phone" | "record";

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/** When a part moves, in the story's own seconds: from `at`, for `len`, and gone again at `to`. */
const at = (start: number, { len, to, of }: { len?: number; to?: number; of?: number } = {}) =>
  ({ "--at": `${start}s`, ...(len ? { "--for": `${len}s` } : null), ...(to ? { "--to": `${to}s` } : null), ...(of ? { "--of": of } : null) }) as CSSProperties;

const chips = {
  strong: "bg-night text-white",
  accent: "bg-accent text-white",
  soft: "bg-tint text-accent",
  debris: "bg-fit-partly-soft text-debris-text",
};

function Chip({ tone, className, style, children }: { tone: keyof typeof chips; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <span style={style} className={cx("whitespace-nowrap rounded-hard px-2 py-1 text-[0.75rem] font-medium leading-none", chips[tone], className)}>
      {children}
    </span>
  );
}

function Check({ className = "size-3" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3.75 8.5 2.75 2.75L12.25 5" />
    </svg>
  );
}

/** The ground of the row being worked on, under its text. */
const Working = ({ from, to }: { from: number; to: number }) => <span style={at(from, { to })} className={`${s.show} absolute inset-x-[-0.5rem] inset-y-0 rounded-[0.5rem] bg-tint`} />;

/** Several readings in one place, one at a time: the first stands until it leaves, the last arrives and stays. */
function Swap({ items, className }: { items: { when: number; node: ReactNode }[]; className?: string }) {
  return (
    <span className={cx("grid items-center", className)}>
      {items.map(({ when, node }, i) => {
        const next = items[i + 1]?.when;
        return (
          <span
            key={when}
            style={i === 0 ? at(next!) : next ? at(when + 0.12, { to: next }) : at(when + 0.12)}
            className={cx("[grid-area:1/1]", i === 0 ? s.out : next ? s.show : s.in)}
          >
            {node}
          </span>
        );
      })}
    </span>
  );
}

/* ---- Nobody at height: four floors, washed pane by pane ---- */

const FLOOR = 1.5;

function Floors() {
  return (
    <>
      <ul className="relative flex flex-1 flex-col">
        {[12, 11, 10, 9].map((level, i) => {
          const from = 1 + i * FLOOR;
          const to = from + FLOOR;
          return (
            <li key={level} className={cx("relative flex-1 grid-cols-[3.75rem_minmax(0,1fr)_3.75rem] items-center gap-2 text-small leading-none", i === 3 ? "hidden min-[75rem]:grid" : "grid")}>
              <Working from={from} to={to} />
              <span className="relative">Level {level}</span>
              <span className={`${s.panes} relative block h-4 bg-hairline`}>
                <span style={at(from, { len: FLOOR })} className={`${s.fill} ${s.steady} absolute inset-0 bg-accent`} />
              </span>
              <span className="relative grid justify-items-end">
                <span style={at(from, { to })} className={`${s.show} [grid-area:1/1] text-[0.75rem] font-medium text-accent`}>
                  Washing
                </span>
                <span style={at(to + 0.15)} className={`${s.in} flex [grid-area:1/1] items-center gap-1 text-[0.75rem] font-medium text-accent`}>
                  <Check /> Clear
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <span className="mt-2 flex h-10 items-center justify-between rounded-[0.5rem] bg-night px-3 text-small font-medium leading-none text-white">
        People at height
        <span className="text-[1.0625rem] font-semibold tracking-[-0.02em] text-accent-on-dark">None</span>
      </span>
    </>
  );
}

/* ---- Cleaner, more often: a scan every other day, and the clean it asks for ---- */

const DAYS = ["F", "S", "S", "M", "T", "W", "T"];
const DAY = 0.72;
const dayAt = (i: number) => 1 + i * DAY;

function Week() {
  return (
    <>
      <span className="relative my-auto grid grid-cols-7">
        {/* The week running, from its first day to its last. */}
        <span className="absolute inset-x-[7.14%] bottom-[1.0625rem] h-0.5 bg-hairline">
          <span style={at(1, { len: 6 * DAY })} className={`${s.fill} ${s.steady} absolute inset-0 bg-accent`} />
        </span>
        {DAYS.map((d, i) => {
          const scan = i % 2 === 0;
          const dirty = i === 4;
          const clean = i === 6;
          return (
            <span key={i} className="relative flex flex-col items-center gap-2">
              <span className="text-[0.75rem] font-medium leading-none text-muted">{d}</span>
              <span className="flex size-9 items-center justify-center">
                {scan ? (
                  <span className="relative flex size-9 items-center justify-center rounded-pill border-2 border-hairline bg-white">
                    <span
                      style={at(dayAt(i))}
                      className={cx(s.in, "absolute -inset-0.5 flex items-center justify-center rounded-pill", clean ? "bg-accent text-white" : dirty ? "border-2 border-debris bg-fit-partly-soft text-debris-text" : "border-2 border-accent bg-tint text-accent")}
                    >
                      {clean ? (
                        <svg viewBox="0 0 16 16" className="size-[1.125rem]" fill="currentColor">
                          <path d="M8 1.5c2.2 2.7 4.25 5 4.25 7.6a4.25 4.25 0 0 1-8.5 0C3.75 6.5 5.8 4.2 8 1.5Z" />
                        </svg>
                      ) : dirty ? (
                        <span className="text-[0.875rem] font-semibold leading-none">{project.debrisZones}</span>
                      ) : (
                        <Check className="size-4" />
                      )}
                    </span>
                  </span>
                ) : (
                  <span className="size-2 rounded-pill bg-white ring-2 ring-hairline" />
                )}
              </span>
            </span>
          );
        })}
      </span>
      <span className="flex h-9 items-center justify-between text-small leading-none">
        Last scan
        <Swap
          className="justify-items-end"
          items={[
            { when: 0, node: <span className="text-muted">Two days ago</span> },
            { when: dayAt(0), node: <Chip tone="soft">Clear</Chip> },
            { when: dayAt(4), node: <Chip tone="debris">Debris on {project.debrisZones} zones</Chip> },
          ]}
        />
      </span>
      <span className="mt-1 flex h-10 items-center justify-between rounded-[0.5rem] bg-night px-3 text-small font-medium leading-none text-white">
        Next clean
        <Swap
          className="justify-items-end"
          items={[
            { when: 0, node: <span className="font-normal text-white/75">When a scan asks</span> },
            { when: dayAt(6), node: <span className="text-[1.0625rem] font-semibold tracking-[-0.02em] text-accent-on-dark">{project.nextClean}</span> },
          ]}
        />
      </span>
    </>
  );
}

/* ---- The right water pressure: one dial, turned down for each surface ---- */

const SURFACES = [
  { name: "Glass facade", bar: zones[0].pressure },
  { name: "Skylight", bar: zones[2].pressure },
  { name: "Shopfront", bar: zones[3].pressure },
  { name: "Solar glass", bar: solarZones[0].pressure },
];
/** When each surface takes the dial (the module's `dial` keyframes keep the same beats). */
const TURN = [0, 2.7, 4.5, 6.3];

function Dial() {
  return (
    <>
      <span className="flex flex-1 items-center justify-between">
        <span className="text-small leading-none text-muted">
          Pressure
          <span className="mt-1.5 block font-medium text-ink">
            <Swap items={SURFACES.map((f, i) => ({ when: TURN[i], node: f.name }))} />
          </span>
        </span>
        <span className="flex items-baseline gap-1.5">
          <Swap className="justify-items-end text-[2.75rem] font-semibold leading-none tracking-[-0.05em] tabular-nums" items={SURFACES.map((f, i) => ({ when: TURN[i], node: parseInt(f.bar, 10) }))} />
          <span className="text-small text-muted">bar</span>
        </span>
      </span>
      <span className="relative my-2 block h-2 shrink-0 min-[75rem]:my-2.5 rounded-pill bg-sunken">
        <span className={`${s.level} absolute inset-0 rounded-pill bg-accent`} />
        <span className={`${s.thumb} absolute inset-0`}>
          <span className="absolute left-0 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-pill border-[3px] border-accent bg-white shadow-screen" />
        </span>
      </span>
      <span className="mt-1.5 grid grid-cols-2 gap-1.5 text-small font-medium leading-none">
        {SURFACES.map((f, i) => (
          <span key={f.name} className="relative flex h-7 items-center justify-center rounded-[0.5rem] bg-paper min-[75rem]:h-9">
            {f.name}
            <span
              style={i === 0 ? at(TURN[1]) : i < 3 ? at(TURN[i], { to: TURN[i + 1] }) : at(TURN[i])}
              className={cx(i === 0 ? s.out : i < 3 ? s.show : s.in, "absolute inset-0 flex items-center justify-center gap-1.5 rounded-[0.5rem] bg-night text-white")}
            >
              {f.name}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}

/* ---- Started from anywhere: the home app ---- */

const AREAS = ["Driveway", "Solar panels", "Windows"];
const PRESS = 3.1;
const AREA = 1.3;

function App() {
  return (
    <>
      <ul className="flex flex-1 flex-col">
        {AREAS.map((a, i) => {
          const from = PRESS + 0.2 + i * AREA;
          const picked = 1 + i * 0.4;
          return (
            <li key={a} className="relative flex flex-1 items-center gap-2.5 border-b border-line text-small leading-none last:border-b-0">
              <Working from={from} to={from + AREA} />
              <span className="relative size-5 rounded-pill border-2 border-hairline">
                <span style={at(picked)} className={`${s.in} absolute -inset-0.5 flex items-center justify-center rounded-pill bg-accent text-white`}>
                  <Check />
                </span>
              </span>
              <span className="relative flex-1 font-medium">{a}</span>
              <span className="relative grid justify-items-end text-[0.75rem] font-medium text-accent">
                <span style={at(from, { to: from + AREA })} className={`${s.show} [grid-area:1/1]`}>
                  Washing
                </span>
                <span style={at(from + AREA + 0.15)} className={`${s.in} [grid-area:1/1]`}>
                  Washed
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <span style={at(PRESS - 0.1, { len: 0.36 })} className={`${s.press} relative mt-2 block h-11 overflow-hidden rounded-pill bg-night text-small font-medium leading-none text-white`}>
        <span style={at(PRESS + 0.2, { len: 3 * AREA })} className={`${s.fill} ${s.steady} absolute inset-0 bg-accent`} />
        <Swap
          className="relative h-full place-items-center"
          items={[
            { when: 0, node: "Start the clean" },
            { when: PRESS, node: "Cleaning" },
            {
              when: PRESS + 0.2 + 3 * AREA,
              node: (
                <span className="flex items-center gap-1.5">
                  <Check className="size-3.5" /> Back on its dock
                </span>
              ),
            },
          ]}
        />
      </span>
      {/* The thumb that starts it. */}
      <span className={`${s.finger} absolute bottom-3 left-1/2 size-9 rounded-pill bg-white/45 ring-2 ring-accent`} />
    </>
  );
}

/* ---- Every clean on record: what was done, what it found, what is due ---- */

function Entry({ from, to, title, line, last, dirty, children }: { from: number; to: number; title: string; line: ReactNode; last?: boolean; dirty?: boolean; children: ReactNode }) {
  return (
    <li className="relative flex flex-1 items-center gap-3">
      <Working from={from} to={to} />
      {last ? null : (
        <span className="absolute left-[0.8125rem] top-1/2 h-full w-0.5 bg-hairline">
          <span style={at(to - 0.5, { len: 0.7 })} className={`${s.drop} absolute inset-0 bg-accent`} />
        </span>
      )}
      <span className="relative size-7 rounded-pill border-2 border-hairline bg-white">
        <span style={at(from + 0.2)} className={cx(s.in, "absolute -inset-0.5 flex items-center justify-center rounded-pill text-white", dirty ? "bg-debris" : last ? "bg-night" : "bg-accent")}>
          {dirty ? <span className="text-[0.875rem] font-semibold leading-none">{project.debrisZones}</span> : last ? <span className="size-2 rounded-pill bg-accent-on-dark" /> : <Check className="size-3.5" />}
        </span>
      </span>
      <span className="relative min-w-0 flex-1 text-small font-medium leading-tight">
        {title}
        <span className="mt-0.5 block text-caption font-normal leading-tight text-muted">{line}</span>
      </span>
      <span style={at(to - 0.9)} className={`${s.in} relative`}>
        {children}
      </span>
    </li>
  );
}

function Record() {
  return (
    <ul className="flex flex-1 flex-col">
      <Entry
        from={0.9}
        to={3.4}
        title="Cleaned today"
        line={
          <span className="flex items-center gap-1.5">
            {zones.length} zones
            <span className="flex gap-0.5">
              {zones.map((z, i) => (
                <span key={z.id} className="relative h-2 w-3 bg-hairline">
                  <span style={at(1.2 + i * 0.35)} className={`${s.in} absolute inset-0 bg-accent`} />
                </span>
              ))}
            </span>
          </span>
        }
      >
        <Chip tone="soft">Logged</Chip>
      </Entry>
      <Entry from={3.4} to={5.7} title="Re-scanned" line={`Debris on ${project.debrisZones} zones`} dirty>
        <Chip tone="debris">Queued</Chip>
      </Entry>
      <Entry from={5.7} to={8} title="Next clean" line="From the re-scan" last>
        <span className="block rounded-[0.5rem] bg-night px-2.5 py-2 text-small font-semibold leading-none text-white">{project.nextClean}</span>
      </Entry>
    </ul>
  );
}

const SCREENS: Record<StoryId, { title: string; sub: string; label: string; body: () => ReactNode }> = {
  shield: { title: "North facade", sub: "Floor by floor, from the dock", label: "The software following a clean down the north facade floor by floor, with nobody at height.", body: Floors },
  repeat: { title: "Scan week", sub: "A scan every two days", label: "A week of scans, one every two days: two clear, one with debris on three zones, and the next clean set for Thursday.", body: Week },
  sliders: { title: "Wash plan", sub: "Set by surface", label: "The pressure turned down for each surface in turn: glass facade, skylight, shopfront and solar glass, the gentlest.", body: Dial },
  phone: { title: "Home", sub: "Choose what to clean", label: "The home system app: three areas chosen, a clean started with one press, and the drone back on its dock.", body: App },
  record: { title: "Clean record", sub: "Demo building", label: "The record of a clean: four zones cleaned, debris found by the re-scan, and the next clean on Thursday.", body: Record },
};

/** A reason card's coded screen. It fills the slot its card gives it (`.screen`). */
export function CardStory({ id }: { id: StoryId }) {
  const { title, sub, label, body: Body } = SCREENS[id];
  return (
    <div
      data-ui=""
      data-demo=""
      role="img"
      aria-label={`${label} Demo data.`}
      className={cx(
        "relative flex h-full flex-col overflow-hidden bg-white p-4 text-ink shadow-float forced-colors:outline forced-colors:outline-1 forced-colors:outline-[CanvasText]",
        s.story,
        id === "phone" ? `${s.phone} rounded-panel` : "rounded-card",
      )}
    >
      <span className="flex items-start justify-between gap-2">
        <span className="min-w-0">
          <span className="block text-[1rem] font-semibold leading-tight tracking-[-0.02em]">{title}</span>
          <span className="mt-0.5 block text-caption leading-tight text-muted">{sub}</span>
        </span>
        <DemoTag />
      </span>
      <span className="mt-3 flex min-h-0 flex-1 flex-col">
        <Body />
      </span>
    </div>
  );
}
