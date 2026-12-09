"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { bento } from "@/content/home";
import { project, rowPanels, solarProject, solarZones, zones } from "@/content/software";
import { Band, Container } from "@/components/ui/Band";
import { SectionHead } from "@/components/ui/SectionHead";
import { useRevealPhase } from "@/components/ui/Reveal";
import { Icon } from "@/components/blocks/Icon";
import { Shell, Tick } from "@/components/home/DemoPanels";
import { DroneGlyph } from "@/components/home/DroneGlyph";
import s from "./PlatformBento.module.css";

type Card = (typeof bento.cards)[number];

// Each ground: the card's surface, its text and its edge. Night carries .on-dark, so the role tokens
// inside it resolve for the dark ground; white carries a hairline so it reads on the white band.
const grounds = {
  night: "on-dark bg-night text-plaster",
  tint: "bg-tint text-ink",
  white: "bg-white text-ink border border-line",
} as const;

// From 1200 two cards over three on a six-column grid; two-up from 768, the fifth across both columns.
const spans = ["min-[75rem]:col-span-3", "min-[75rem]:col-span-3", "min-[75rem]:col-span-2", "min-[75rem]:col-span-2", "md:col-span-2 min-[75rem]:col-span-2"];

/** A part's stagger inside a screen, read by the module's delays. */
const at = (i: number) => ({ "--i": i }) as CSSProperties;

/** A status chip with its mark, popping in on its beat. */
function Chip({ i, children }: { i: number; children: ReactNode }) {
  return (
    <span className={`${s.pop} inline-flex items-center gap-2 rounded-pill border border-line bg-white py-1 pr-3 pl-1 text-caption leading-tight`} style={at(i)}>
      <Tick />
      {children}
    </span>
  );
}

// The five screens, each a view of the demo model that neither the reason cards nor the step stage
// shows: the wash route, what the dock connects, the dock between cleans, the solar rows on their
// interval and the home dock. Drawn in code, each says Demo data; their figures never count.

function Route() {
  const route = [...zones].sort((a, b) => a.order - b.order);
  return (
    <Shell size="stage" label={`The wash plan for the demo building: ${route.map((z) => `${z.name}, ${z.preset.toLowerCase()} at ${z.pressure}`).join("; ")}.`} title={project.view} sub={project.name}>
      <ol className="relative flex flex-col gap-3.5">
        {/* The route's line, drawn down behind the stops. */}
        <span aria-hidden="true" className={`${s.draw} absolute top-3 bottom-3 left-[0.6875rem] w-px bg-line`} />
        {route.map((z, i) => (
          <li key={z.id} className="relative grid grid-cols-[1.375rem_minmax(0,1fr)_auto] items-center gap-x-3 text-caption leading-tight">
            <span className={`${s.pop} flex size-[1.375rem] items-center justify-center rounded-pill bg-accent text-[0.6875rem] font-semibold text-white`} style={at(i)}>
              {z.order}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-medium">{z.name}</span>
              <span className="block truncate text-muted">{z.surface}</span>
            </span>
            <span className={`${s.pop} rounded-hard bg-tint px-2 py-1 text-accent`} style={at(i + 1)}>
              {/* On a phone the chip keeps the pressure alone, so the zone's name has the room. */}
              <span className="hidden sm:inline">{z.preset.split(",")[0]} · </span>
              {z.pressure}
            </span>
          </li>
        ))}
      </ol>
    </Shell>
  );
}

// The two rings' glyphs, Lienry's own line icons, drawn on a 24 grid like Icon's.
const glyphs = {
  water: "M12 3.5c3 3.8 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 2.5-6.2 5.5-10Z",
  power: "M13 3 6 13.5h5L10 21l7-10.5h-5L13 3Z",
  desktop: "M4 5h16v10H4V5Zm5 14h6m-3-4v4",
} as const;

function Glyph({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** One ring: a dashed circle and its glyphs set evenly round it, starting at `start` degrees. */
function Ring({ r, start, cls, items }: { r: number; start: number; cls: string; items: ReactNode[] }) {
  return (
    <span className={`${cls} absolute inset-0`}>
      <span aria-hidden="true" className="absolute top-1/2 left-1/2 rounded-pill border border-dashed border-border-strong" style={{ width: r * 2, height: r * 2, translate: "-50% -50%" }} />
      {items.map((item, i) => {
        const a = ((start + (360 / items.length) * i) * Math.PI) / 180;
        return (
          <span key={i} className="absolute top-1/2 left-1/2" style={{ translate: `calc(-50% + ${Math.round(Math.cos(a) * r)}px) calc(-50% + ${Math.round(Math.sin(a) * r)}px)` }}>
            <span className={`${s.upright} block`}>
              <span className={`${s.pop} flex size-9 items-center justify-center rounded-pill border border-line bg-white text-accent shadow-[0_6px_14px_-8px_rgb(17_26_34/0.35)]`} style={at(i + 2)}>
                {item}
              </span>
            </span>
          </span>
        );
      })}
    </span>
  );
}

function Supply() {
  return (
    <Shell size="stage" label="What the roof dock connects: water and power on the tether to the drone, with the desktop software and the obstacle camera around it." title="Dock supply" sub="Roof dock">
      {/* Inner ring: what the tether carries. Outer: what the dock connects to (the roof system's own
          parts: no phone app, which only the home system has), at 30 and 210 degrees, so the lower one
          stays clear of the card's foot. */}
      <span className="relative mx-auto block size-[13.5rem] shrink-0">
        <Ring r={50} start={0} cls={s.ringIn} items={[<Glyph key="w" d={glyphs.water} />, <Glyph key="p" d={glyphs.power} />]} />
        <Ring r={88} start={30} cls={s.ringOut} items={[<Glyph key="d" d={glyphs.desktop} />, <Icon key="c" name="camera" className="size-4" />]} />
        <span className={`${s.pop} absolute top-1/2 left-1/2 flex size-14 -translate-1/2 items-center justify-center rounded-pill bg-accent text-white`} style={at(0)}>
          <DroneGlyph className="size-8" />
        </span>
      </span>
    </Shell>
  );
}

function Between() {
  const p = rowPanels.betweenCleans;
  return (
    <Shell size="stage" label={p.label} title={p.title} sub={p.sub}>
      <span className="flex flex-wrap gap-2">
        {p.rows.map((r, i) => (
          <Chip key={r} i={i}>
            {r}
          </Chip>
        ))}
      </span>
      {/* Now to the next clean: the line grows to its dot, which fills as it lands. */}
      <span className="mt-5 flex items-center gap-3 text-caption leading-tight">
        <span className="relative h-1.5 flex-1 overflow-hidden rounded-pill bg-sunken forced-colors:outline forced-colors:outline-1 forced-colors:outline-[CanvasText]">
          <span className={`${s.grow} absolute inset-y-0 left-0 w-3/5 rounded-pill bg-accent forced-colors:bg-[CanvasText] forced-colors:[forced-color-adjust:none]`} style={at(1)} />
        </span>
        <span aria-hidden="true" className={`${s.fill} size-3 rounded-pill border-2 border-accent bg-accent`} />
      </span>
      <span className="mt-2.5 flex items-center justify-between text-caption leading-tight">
        <span className="text-muted">{p.next}</span>
        <span className="font-medium">{project.nextClean}</span>
      </span>
    </Shell>
  );
}

function Rows() {
  const p = rowPanels.rowSchedule;
  return (
    <Shell size="stage" label={p.label} title={p.title} sub={solarProject.name}>
      <ul className="flex flex-col gap-2.5">
        {solarZones.map((z, i) => {
          const washed = i < p.washed;
          return (
            <li key={z.id} className="grid grid-cols-[3rem_minmax(0,1fr)_3.75rem] items-center gap-x-3 text-caption leading-tight">
              <span className="font-medium">{z.name}</span>
              <span className="h-1.5 overflow-hidden rounded-pill bg-sunken forced-colors:outline forced-colors:outline-1 forced-colors:outline-[CanvasText]">
                {washed ? <span className={`${s.grow} block h-full rounded-pill bg-accent forced-colors:bg-[CanvasText] forced-colors:[forced-color-adjust:none]`} style={at(i)} /> : null}
              </span>
              <span className={`${s.pop} text-right ${washed ? "text-accent" : "text-muted"}`} style={at(i)}>
                {washed ? p.states.washed : p.states.queued}
              </span>
            </li>
          );
        })}
      </ul>
    </Shell>
  );
}

function Tap() {
  const p = rowPanels.groundPod;
  return (
    <Shell size="stage" label={p.label} title={p.title} sub={p.sub}>
      <ul className="flex flex-col">
        {p.rows.map((r, i) => (
          <li key={r} className="flex items-center gap-2.5 border-b border-line py-2 text-caption leading-tight last:border-b-0">
            <span className={`${s.pop} flex`} style={at(i)}>
              <Tick />
            </span>
            {r}
          </li>
        ))}
      </ul>
    </Shell>
  );
}

const screens: Record<Card["id"], () => ReactNode> = { route: Route, supply: Supply, between: Between, rows: Rows, tap: Tap };

/**
 * One panel: the icon and the arrow, the title (its link's ::after covers the card), the line and the
 * screen, set at the card's foot and cropped by it. Each card gates its own screen, so a panel low on a
 * phone assembles when it arrives, not when the first one does.
 */
function BentoCard({ card, index }: { card: Card; index: number }) {
  const [ref, phase] = useRevealPhase<HTMLLIElement>(true);
  const Screen = screens[card.id];
  const top = index < 2;
  // From 1200 the bottom row follows the top by 140ms; within a row each card follows the last by 140ms.
  const delay = { "--d": `${(top ? index : index - 2) * 140 + (top ? 0 : 140)}ms` } as CSSProperties;
  return (
    <li
      ref={ref}
      data-phase={phase}
      data-ground={card.ground}
      className={`${s.card} relative flex flex-col overflow-hidden rounded-panel px-6 pt-6 md:px-8 md:pt-8 ${grounds[card.ground]} ${spans[index]}`}
      style={delay}
    >
      <div className="flex items-start justify-between gap-4">
        <span aria-hidden="true" className={`flex size-10 items-center justify-center rounded-pill ${card.ground === "night" ? "bg-white/10 text-glass-on-dark" : card.ground === "white" ? "bg-tint text-accent" : "bg-white text-accent"}`}>
          <Icon name={card.icon} className="size-5" />
        </span>
        <span aria-hidden="true" className={`${s.arrow} flex size-10 items-center justify-center rounded-pill border ${card.ground === "night" ? "border-white/25" : "border-border-strong"}`}>
          <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        </span>
      </div>
      <h3 className="mt-6 text-h3">
        <Link
          href={card.href}
          className="after:absolute after:inset-0 after:z-10 after:rounded-panel after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-3 focus-visible:after:outline-solid focus-visible:after:outline-focus"
        >
          {card.title}
        </Link>
      </h3>
      <p className="mt-3 max-w-[34ch] text-body leading-[1.5] text-fg-muted">{card.line}</p>
      {/* The screen sits at the foot and runs past it, so the card's edge crops its last rows. */}
      <div className="mt-auto pt-8">
        <div className={`${s.screen} mx-auto -mb-6 w-full ${top ? "h-[19rem] max-w-[28rem]" : "h-[14.5rem] max-w-[22rem]"} ${card.ground === "white" ? "rounded-card shadow-[0_0_0_1px_var(--color-line),0_18px_40px_-24px_rgb(17_26_34/0.35)]" : "rounded-card shadow-[0_24px_48px_-24px_rgb(0_0_0/0.45)]"}`}>
          <Screen />
        </div>
      </div>
    </li>
  );
}

/**
 * The bento between the reasons and the steps (the reference's product grid, in Lienry's own parts):
 * a centred head, then five linked panels on night, tint and white grounds, each a title, one line and a
 * small coded screen that assembles once as it arrives, and the illustrative note under them. Titles are
 * h3 under the band's h2; nothing in a screen is a heading.
 */
export function PlatformBento() {
  return (
    <Band id="one-system" tone="plaster" labelledBy="one-system-heading">
      <Container>
        <SectionHead id="one-system-heading" layout="center" headline={bento.headline} intro={bento.intro} />
        <ul className="mt-(--head-gap) grid gap-4 md:grid-cols-2 min-[75rem]:grid-cols-6 min-[75rem]:gap-6">
          {bento.cards.map((c, i) => (
            <BentoCard key={c.id} card={c} index={i} />
          ))}
        </ul>
        <p className="mx-auto mt-8 max-w-none text-center text-caption leading-[1.5] text-muted">{bento.note}</p>
      </Container>
    </Band>
  );
}
