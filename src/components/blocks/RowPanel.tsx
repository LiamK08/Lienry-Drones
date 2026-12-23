import type { CSSProperties, ReactNode } from "react";
import { project, rowPanels, solarProject } from "@/content/software";
import { Dock, Drawing, H1, Tap } from "@/components/drawings/kit";
import { CardPanelStill } from "@/components/home/DemoPanels";
import { RowLife } from "@/components/blocks/RowLife";
import { DemoTag } from "@/components/ui/DemoTag";
import styles from "./RowPanel.module.css";

export type RowPanelId = "between-cleans" | "rescan-week" | "home-dock" | "home-surfaces" | "solar-glass" | "row-interval" | "right-pressure";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/** The white card on the glass: its title, a muted line and the Demo data tag, then its body, and a status pill
 *  half over its foot. Read as one image, by its label. */
function Card({ label, title, sub, status, children }: { label: string; title: string; sub: string; status: string; children: ReactNode }) {
  return (
    <RowLife className={styles.life}>
      <div data-ui="" data-demo="" role="img" aria-label={`${label} Demo data.`} className="flex flex-col items-center">
        <div className={`${styles.card} w-full rounded-card bg-white p-4 pb-8 text-ink shadow-screen`}>
          <span className="flex items-start justify-between gap-3">
            <span className="min-w-0">
              <span className="block text-[0.9375rem] font-semibold leading-tight tracking-[-0.02em]">{title}</span>
              <span className="mt-1 block text-caption leading-tight text-muted">{sub}</span>
            </span>
            <DemoTag />
          </span>
          {children}
        </div>
        <span className={`${styles.status} relative -mt-3.5 flex h-7 items-center gap-2 rounded-pill bg-white pl-2.5 pr-3.5 text-caption font-medium leading-none text-ink`}>
          <span className={styles.dot} />
          {status}
        </span>
      </div>
    </RowLife>
  );
}

/** The card's one strong chip. */
function Chip({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`${styles.chip} whitespace-nowrap rounded-pill bg-accent px-2.5 py-[0.3125rem] text-caption font-medium leading-none text-white ${className}`}>{children}</span>;
}

/** A card's last line: what comes next, with its time in the chip. */
function Next({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex items-center justify-between gap-3 text-caption leading-tight">
      <span className="text-muted">{label}</span>
      <Chip>{value}</Chip>
    </span>
  );
}

function BetweenCleans() {
  const p = rowPanels.betweenCleans;
  return (
    <Card {...p}>
      {/* From the last clean to the next: solid as far as now. */}
      <svg viewBox="0 0 272 18" className="mt-5 w-full" fill="none" aria-hidden="true">
        <path d="M160 9h98" stroke="var(--color-hairline)" strokeWidth="2" strokeDasharray="1 6" strokeLinecap="round" />
        <path d="M7 9h153" stroke="var(--color-accent)" strokeWidth="2" pathLength="1" className={styles.draw} />
        <circle cx="7" cy="9" r="5" fill="var(--color-accent)" />
        <circle cx="265" cy="9" r="5" fill="var(--color-white)" stroke="var(--color-accent)" strokeWidth="2" />
        <circle cx="160" cy="9" r="6" fill="var(--color-water)" className={styles.pulse} />
        <circle cx="160" cy="9" r="6" fill="var(--color-white)" stroke="var(--color-accent)" strokeWidth="2" />
        <circle cx="160" cy="9" r="2.5" fill="var(--color-accent)" />
      </svg>
      <span className="relative mt-1.5 flex justify-between text-[0.75rem] leading-none text-muted">
        <span>{p.stations[0]}</span>
        <span className="absolute left-[58.8%] -translate-x-1/2 font-medium text-ink">{p.stations[1]}</span>
        <span>{p.stations[2]}</span>
      </span>
      <span className="mb-3 mt-4 block border-t border-line">
        {p.facts.map((f) => (
          <span key={f.term} className="flex items-center justify-between border-b border-line py-2 text-caption leading-tight">
            <span className="text-muted">{f.term}</span>
            <span className="font-medium">{f.value}</span>
          </span>
        ))}
      </span>
      <Next label={p.next} value={project.nextClean} />
    </Card>
  );
}

/** A day's centre across the week, in the 272-unit body. */
const day = (i: number) => +(((i + 0.5) * 272) / 7).toFixed(2);

function RescanWeek() {
  const p = rowPanels.rescanWeek;
  // One hop per interval, from each re-scan to the next.
  const hops = p.scans.slice(0, -1).map((d, i) => `M${day(d)} 28Q${day(d + 1)}-16 ${day(p.scans[i + 1])} 28`);
  return (
    <Card {...p}>
      <svg viewBox="0 0 272 58" className="mt-4 w-full" fill="none" aria-hidden="true">
        {hops.map((d, i) => (
          <path key={d} d={d} stroke="var(--color-map-half)" strokeWidth="1.5" pathLength="1" className={styles.draw} style={step(i)} />
        ))}
        <path d={hops.join("")} stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" pathLength="100" className={styles.hop} />
        {p.days.map((_, i) => {
          const x = day(i);
          if (i === p.clean) return <circle key={i} cx={x} cy="42" r="13" fill="var(--color-accent)" />;
          if (!(p.scans as readonly number[]).includes(i)) return <circle key={i} cx={x} cy="42" r="2" fill="var(--color-hairline)" />;
          const [ink, ground] = i === p.debris ? ["var(--color-debris)", "var(--color-fit-partly-soft)"] : i < p.debris ? ["var(--color-accent)", "var(--color-tint)"] : ["var(--color-map-half)", "var(--color-white)"];
          return (
            <g key={i} stroke={ink} strokeWidth="1.5">
              <circle cx={x} cy="42" r="11" fill={ground} />
              <circle cx={x} cy="42" r="3" fill={ink} stroke="none" />
            </g>
          );
        })}
        {/* The clean's own mark: a drop. */}
        <path d={`M${day(p.clean)} 35.5c2.6 3.2 4 5.3 4 7.3a4 4 0 0 1-8 0c0-2 1.4-4.1 4-7.3Z`} fill="var(--color-white)" />
      </svg>
      <span className="mt-2 grid grid-cols-7 text-center text-[0.75rem] leading-none text-muted">
        {p.days.map((d, i) => (
          <span key={i} className={i === p.clean ? "font-semibold text-accent" : ""}>
            {d}
          </span>
        ))}
      </span>
      <span className="mb-3 mt-4 flex items-center justify-between border-y border-line py-2 text-caption leading-tight">
        <span className="flex items-center gap-2">
          <span className="size-2.5 bg-debris" />
          {p.found.term}
        </span>
        <span className="font-medium">{p.found.value}</span>
      </span>
      <Next label={p.next} value={project.nextClean} />
    </Card>
  );
}

function HomeDock() {
  const p = rowPanels.homeDock;
  const tether = "M168 86C198 86 194 52 229 48";
  return (
    <Card {...p}>
      <span className="relative mt-4 block">
        <Drawing viewBox="0 0 272 150" rest stroke="var(--d-line)" className="w-full">
          <path d="M4 112h264" stroke="var(--d-soft)" strokeWidth="1" />
          <Tap x={14} y={56} scale={1.05} />
          <path d="M6 56h20" stroke="var(--d-soft)" strokeWidth="1" />
          {/* The two supplies into the dock, then one line out of it. */}
          <path d="M20 32v8c0 6 4 8 10 8h36c22 0 18 34 40 34" stroke="var(--d-soft)" strokeWidth="5" />
          <path d="M20 32v8c0 6 4 8 10 8h36c22 0 18 34 40 34" stroke="var(--color-white)" strokeWidth="2" />
          <path d="M20 32v8c0 6 4 8 10 8h36c22 0 18 34 40 34" stroke="var(--d-water)" strokeWidth="2" className={styles.flow} />
          <path d="M9 90h11m-11 7h11M20 86.5h7a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-7zM31 93.5h75" />
          <Dock x={136} y={112} scale={0.56} open />
          <path d={tether} strokeWidth="9" />
          <path d={tether} stroke="var(--color-white)" strokeWidth="6.5" />
          <path d={tether} stroke="var(--d-line)" strokeWidth="1.5" transform="translate(0 1.7)" />
          <path d={tether} stroke="var(--d-water)" strokeWidth="2" transform="translate(0 -1.5)" className={styles.flow} />
          <H1 x={218} y={39} scale={0.3} lance={false} />
        </Drawing>
        {/* Each word on clear ground: over its supply, under its supply, and under the one line that leaves. */}
        <span className="absolute left-[14.5%] top-[16%] text-[0.75rem] leading-none text-muted">{p.water}</span>
        <span className="absolute bottom-[0.5rem] left-[2%] text-[0.75rem] leading-none text-muted">{p.power}</span>
        <span className="absolute bottom-0 right-0">
          <Chip>{p.line}</Chip>
        </span>
      </span>
    </Card>
  );
}

/** A surface's swatch: a 28px tile of the material, in the drawing kit's hand. */
const swatches: Record<string, ReactNode> = {
  windows: (
    <>
      <path d="M3 3h22v22H3zM14 3v22M3 14h22" fill="var(--color-white)" />
      <path d="M5.5 11 11 5.5M16.5 22l5.5-5.5" strokeWidth="1.25" />
    </>
  ),
  panels: (
    <>
      <path d="M3 3h22v22H3z" fill="var(--color-accent)" />
      <path d="M10.3 3v22M17.7 3v22M3 10.3h22M3 17.7h22" stroke="var(--color-white)" strokeWidth="1" />
    </>
  ),
  render: <path d="M7 8h.01M14 6h.01M21 9h.01M10 13h.01M18 14h.01M6 18h.01M13 20h.01M21 20h.01M16 10h.01M9 23h.01" strokeWidth="2.25" />,
  roofing: <path d="M3 8.5c3.7 0 3.7 3 7.3 3s3.7-3 7.4-3 3.7 3 7.3 3M3 15.5c3.7 0 3.7 3 7.3 3s3.7-3 7.4-3 3.7 3 7.3 3M10.3 4v7.5M17.7 8.5v7M10.3 18.5V24M17.7 4v1" />,
  driveway: <path d="M3 8.5h22M3 14h22M3 19.5h22M9 3v5.5M19 3v5.5M14 8.5V14M9 14v5.5M19 14v5.5M14 19.5V25" />,
};

/** The water's shape at each preset: how far the fan opens, how many jets, and how heavy each is. */
const fans: Record<string, { open: number; jets: number; weight: number; dash?: string }> = {
  Standard: { open: 3, jets: 3, weight: 2 },
  Gentle: { open: 6, jets: 3, weight: 1.5 },
  Low: { open: 9, jets: 5, weight: 1.25 },
  Solar: { open: 6, jets: 4, weight: 1.25, dash: "2 2.5" },
};

function Fan({ preset, on }: { preset: string; on: boolean }) {
  const { open, jets, weight, dash } = fans[preset.split(",")[0]];
  return (
    <svg viewBox="0 0 34 22" className="h-[1.375rem] w-[2.125rem] shrink-0" fill="none" stroke={on ? "var(--color-accent)" : "var(--color-map-half)"} strokeLinecap="round" aria-hidden="true">
      <path d="M1 8.5h5v5H1z" fill={on ? "var(--color-accent)" : "var(--color-map-half)"} strokeLinejoin="round" />
      {Array.from({ length: jets }, (_, i) => {
        const at = -1 + (2 * i) / (jets - 1);
        return <path key={i} d={`M10 ${11 + at * 1.5}L31 ${(11 + at * open).toFixed(1)}`} strokeWidth={weight} strokeDasharray={on ? "4 4" : dash} className={on ? styles.spray : undefined} />;
      })}
    </svg>
  );
}

function HomeSurfaces() {
  const p = rowPanels.homeSurfaces;
  return (
    <Card {...p}>
      <span className="-mx-2 mt-3 block">
        {p.rows.map((r, i) => {
          const on = r.id === p.active;
          return (
            <span key={r.id} style={step(i)} className={`${styles.row} flex items-center gap-2.5 rounded-[0.625rem] px-2 py-[0.3125rem] text-caption leading-tight ${on ? "bg-tint" : ""}`}>
              <svg viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="var(--color-accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="1" y="1" width="26" height="26" rx="4" fill={on ? "var(--color-white)" : "var(--color-tint)"} stroke="none" />
                {swatches[r.id]}
              </svg>
              <span className={`min-w-0 flex-1 ${on ? "font-medium" : ""}`}>{r.name}</span>
              {on ? <Chip>{r.preset}</Chip> : <span className="text-muted">{r.preset}</span>}
              <Fan preset={r.preset} on={on} />
            </span>
          );
        })}
      </span>
    </Card>
  );
}

const CELLS = { cols: 10, rows: 3 };

function SolarGlass() {
  const p = rowPanels.solarGlass;
  const top = Math.max(...p.presets.map((s) => parseInt(s.pressure, 10)));
  return (
    <Card {...p}>
      {/* What the camera sees: a panel inside its brackets, the look passing down it. */}
      <span className={`${styles.view} relative mt-4 block overflow-hidden rounded-[0.5rem] bg-tint`}>
        <svg viewBox="0 0 272 92" className="w-full" fill="none" aria-hidden="true">
          <rect x="28" y="18" width="216" height="56" rx="2" fill="var(--color-accent-hover)" />
          {Array.from({ length: CELLS.cols * CELLS.rows }, (_, i) => (
            <rect key={i} x={31 + (i % CELLS.cols) * 21.1} y={21 + Math.floor(i / CELLS.cols) * 16.9} width="19.5" height="15.5" rx="1" fill="var(--color-accent)" />
          ))}
          <path d="M96 18h34L104 74H70z" fill="var(--color-white)" fillOpacity=".14" />
          <path d="M16 24v-9a5 5 0 0 1 5-5h9M242 10h9a5 5 0 0 1 5 5v9M256 68v9a5 5 0 0 1-5 5h-9M30 82h-9a5 5 0 0 1-5-5v-9" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className={styles.look} />
      </span>
      <span className="mt-4 grid grid-cols-4 items-end gap-2">
        {p.presets.map((s, i) => {
          const share = parseInt(s.pressure, 10) / top;
          return (
            <span key={s.name} className="flex flex-col items-center gap-1.5 text-[0.75rem] leading-none">
              {i === 0 ? <Chip>{s.pressure}</Chip> : null}
              <span className="flex h-9 w-full items-end">
                <span style={{ ...step(i), height: `${(share * 100).toFixed(1)}%` }} className={`${styles.bar} block w-full rounded-hard ${i === 0 ? "bg-accent" : "bg-map-pending"}`} />
              </span>
              <span className={i === 0 ? "font-medium text-ink" : "text-muted"}>{s.name}</span>
            </span>
          );
        })}
      </span>
    </Card>
  );
}

function RowInterval() {
  const p = rowPanels.rowInterval;
  return (
    <Card {...p}>
      <span className="relative mt-4 grid grid-cols-2 rounded-pill bg-paper p-1 text-center text-caption leading-none">
        <span className={`${styles.thumb} absolute inset-y-1 left-1/2 right-1 rounded-pill bg-white shadow-screen`} />
        <span className="relative py-2 text-muted">{p.options[0]}</span>
        <span className="relative py-2 font-medium">{p.options[1]}</span>
      </span>
      <span className="mt-4 grid grid-cols-7 gap-1 text-center text-[0.75rem] leading-none text-muted">
        {p.days.map((d, i) => (
          <span key={i} className="pb-1">
            {d}
          </span>
        ))}
        {Array.from({ length: p.weeks * 7 }, (_, i) => {
          const week = Math.floor(i / 7);
          const wash = i % 7 === p.day;
          // The weeks the new interval adds arrive after the ones it had.
          return wash ? (
            <span key={i} style={step(week)} className={`${week % 2 ? styles.added : ""} ${week === 0 ? styles.due : ""} flex h-5 items-center justify-center rounded-hard bg-accent text-white`}>
              <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
                <path d="M8 2.5c3 3.7 4.5 6 4.5 8.2a4.5 4.5 0 0 1-9 0C3.5 8.5 5 6.2 8 2.5Z" fill="currentColor" />
              </svg>
            </span>
          ) : (
            <span key={i} className="h-5 rounded-hard bg-paper" />
          );
        })}
      </span>
      <span className="mt-4 block">
        <Next label={p.next} value={solarProject.nextClean} />
      </span>
    </Card>
  );
}

/**
 * The coded card on a feature row's glass (GlassScene): one idea of the row drawn from the software's demo data
 * (src/content/software.ts), never a figure of Lienry's own. It arrives once as it scrolls in; after that one
 * small thing in it goes on moving, on screen only, held under the pointer and still under reduced motion.
 */
export function RowPanel({ id }: { id: RowPanelId }) {
  switch (id) {
    case "between-cleans":
      return <BetweenCleans />;
    case "rescan-week":
      return <RescanWeek />;
    case "home-dock":
      return <HomeDock />;
    case "home-surfaces":
      return <HomeSurfaces />;
    case "solar-glass":
      return <SolarGlass />;
    case "row-interval":
      return <RowInterval />;
    case "right-pressure":
      return <CardPanelStill id="sliders" />;
  }
}
