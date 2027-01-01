"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { bento } from "@/content/home";
import { project, rowPanels, solarProject, solarZones, zones } from "@/content/software";
import { Band, Container } from "@/components/ui/Band";
import { DemoTag } from "@/components/ui/DemoTag";
import { Pager, pagerKeys, stepTrack, usePager } from "@/components/ui/Pager";
import type { RevealPhase } from "@/components/ui/Reveal";
import { SectionHead } from "@/components/ui/SectionHead";
import { Drawing, Drone, DRONE_AT, House, Trailer, hoseAt, hosePath, reelAt } from "@/components/drawings/kit";
import { MENU_GLYPHS } from "@/components/site/menuGlyphs";
import { DroneGlyph } from "@/components/home/DroneGlyph";
import { PanelTexture, type Motif } from "@/components/home/PanelTexture";
import { usePageVisible, useHydrated, useMediaQuery, useOnScreen, usePrefersReducedMotion } from "@/lib/hooks";
import s from "./PlatformBento.module.css";

type Card = (typeof bento.cards)[number];

// Each ground: the panel's surface and its text. Night carries .on-dark, so the role tokens inside it resolve for
// the dark ground. The sky's colour and the night's glow are a layer of their own under everything (.ground).
const grounds = {
  night: "on-dark bg-night text-plaster",
  sky: "bg-sky text-ink",
  white: "bg-white text-ink",
  tint: "bg-tint text-ink",
} as const;

// From 1024 two panels over three; from 768 the night one across the top and the rest in pairs; below, a row.
const spans: Record<Card["id"], string> = {
  route: "md:col-span-2 lg:col-span-7",
  supply: "lg:col-span-5",
  between: "lg:col-span-4",
  house: "lg:col-span-4",
  rows: "lg:col-span-4",
};

// The titles sit at the card step (written out: the utility `text-card` is taken by a colour of that name), and
// the top row's grow to the h3 step from 1024.
const titles = {
  card: "text-[length:var(--text-card)] leading-[1.16] tracking-[-0.02em]",
  wide: "max-lg:text-[length:var(--text-card)] max-lg:leading-[1.16] max-lg:tracking-[-0.02em] lg:text-h3",
} as const;

/** A row's mark: a tick, or the debris sign. */
function Tick({ tone = "accent" }: { tone?: "accent" | "debris" }) {
  return (
    <span aria-hidden="true" className={`flex size-5 shrink-0 items-center justify-center rounded-pill ${tone === "accent" ? "bg-tint text-accent" : "bg-fit-partly-soft text-debris-text"}`}>
      <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {tone === "accent" ? <path d="m4 8.5 2.5 2.5L12 5.5" /> : <path d="M8 4.5v4.5M8 11.5v.01" />}
      </svg>
    </span>
  );
}

/** A part's place in its screen's order of arrival, read by the module's delays. */
const at = (i: number) => ({ "--i": i }) as CSSProperties;

/** A glyph on its tile, in the header menus' hand: night on a light panel, a raised tile on night. */
function Tile({ base, accent, className = "" }: { base: ReactNode; accent: ReactNode; className?: string }) {
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center text-white forced-color-adjust-none ${className}`}>
      <svg viewBox="0 0 24 24" className="size-[60%]" fill="currentColor" fillRule="evenodd">
        {base}
        <g className="fill-water">{accent}</g>
      </svg>
    </span>
  );
}

/** A coded screen: a white card with its title, its Demo data tag and what it is about, then its body. It runs
 *  off the panel's foot. `over` is a card of its own that breaks out of the screen's edge. */
function Screen({ label, title, sub, night = false, className = "", over, children }: { label: string; title: string; sub: string; night?: boolean; className?: string; over?: ReactNode; children: ReactNode }) {
  return (
    <div
      data-ui=""
      data-demo=""
      data-part="screen"
      role="img"
      aria-label={`${label} Demo data.`}
      className={`${s.screen} relative rounded-t-card bg-white px-4 pt-4 text-ink sm:px-5 sm:pt-5 ${night ? "shadow-float" : "shadow-screen"} ${className}`}
    >
      <span className="flex items-center gap-2.5">
        <span className="text-body leading-tight font-semibold tracking-[-0.02em]">{title}</span>
        <DemoTag />
      </span>
      <span className="mt-1 block text-caption leading-tight text-muted">{sub}</span>
      {children}
      {over}
    </div>
  );
}

/** An 8px bar, filled to `share`: the fill slides along its track, so its round end keeps its shape. */
function Meter({ share, i = 0, className = "" }: { share: number; i?: number; className?: string }) {
  return (
    <span className={`block h-2 overflow-hidden rounded-pill bg-sunken forced-colors:outline forced-colors:outline-1 forced-colors:outline-[CanvasText] ${className}`}>
      <span className={`${s.fill} block h-full rounded-pill bg-accent forced-colors:bg-[CanvasText] forced-colors:[forced-color-adjust:none]`} style={{ ...at(i), "--to": `${(share - 1) * 100}%` } as CSSProperties} />
    </span>
  );
}

const chips = { night: "bg-night text-white", accent: "bg-accent text-white", tint: "bg-tint text-accent" } as const;

function Chip({ tone, i = 0, className = "", children }: { tone: keyof typeof chips; i?: number; className?: string; children: ReactNode }) {
  return (
    <span className={`${s.pop} inline-flex h-6 items-center justify-center rounded-pill px-2.5 text-caption leading-none font-medium whitespace-nowrap ${chips[tone]} ${className}`} style={at(i)}>
      {children}
    </span>
  );
}

// The five scenes: each a picture and the coded screen it belongs to, in a view of the demo model that neither
// the reason cards nor the scan story shows. The screens' figures never count.

// The drone's drawing carries its hose out to the panel's right edge, so its box is wider than the drone.
const H1_BOX = { x: -150, y: -50, w: 360, h: 118 };
const [NOZZLE_X, NOZZLE_Y] = DRONE_AT.nozzle;
/** A pressure's length on the plan's bars, against 80 bar. */
const pressure = (z: { pressure: string }) => parseInt(z.pressure, 10) / 80;

/** The wash plan, washed: the drone at work over the screen, its water bouncing off the top edge. */
function Route({ live }: { live: boolean }) {
  const plan = [...zones].sort((a, b) => a.order - b.order);
  return (
    <>
      <div className={`${s.drone} absolute -right-6 bottom-full mb-4 w-[max(12.75rem,58cqw)] lg:-right-8 lg:mb-5`}>
        <Drawing ground="night" rest={!live} viewBox={`${H1_BOX.x} ${H1_BOX.y} ${H1_BOX.w} ${H1_BOX.h}`} className={`${s.hover} h-auto w-full`}>
          <path d="M38 20C40 58 96 70 132 52 164 36 178 4 212-2" stroke="var(--d-soft)" strokeWidth="3" />
          <path d="M38 20C40 58 96 70 132 52 164 36 178 4 212-2" stroke="var(--d-water)" className={s.flow} />
          <Drone />
        </Drawing>
        <span data-part="nozzle" className="absolute" style={{ left: `${((NOZZLE_X - 3 - H1_BOX.x) / H1_BOX.w) * 100}%`, top: `${((NOZZLE_Y - H1_BOX.y) / H1_BOX.h) * 100}%` }} />
      </div>
      <Screen
        night
        label={`The wash plan for the demo building: ${plan.map((z) => `${z.name}, ${z.preset.toLowerCase()} at ${z.pressure}`).join("; ")}. Debris on ${project.debrisZones} zones, ready to add to the plan.`}
        title="Wash plan"
        sub={project.name}
        className="-mx-2 h-[18.75rem] md:mx-auto md:h-[18.5rem] md:w-[28.75rem]"
        over={
          <span className={`${s.last} absolute -right-1 bottom-3 flex items-center gap-2.5 rounded-card bg-white py-2.5 pr-2.5 pl-3 shadow-float md:top-4 md:gap-3 md:-right-12 md:bottom-auto md:py-3.5 md:pr-3.5 md:pl-4`}>
            <Tick tone="debris" />
            <span className="text-caption leading-tight font-medium whitespace-nowrap md:text-small md:leading-tight">Debris on {project.debrisZones} zones</span>
            <span className="inline-flex h-7 items-center rounded-pill bg-accent px-3 text-caption leading-none font-medium whitespace-nowrap text-white">Add to plan</span>
          </span>
        }
      >
        <span className="mt-4 flex flex-col gap-3 md:mt-6 md:gap-4">
          {plan.map((z, i) => (
            <span key={z.id} className="grid grid-cols-[minmax(0,1fr)_3.75rem] items-center gap-x-5 text-caption leading-tight">
              <span>
                <span className="flex justify-between gap-3">
                  <span className="font-medium whitespace-nowrap">{z.name}</span>
                  <span className="hidden text-muted md:inline">{z.surface}</span>
                </span>
                <Meter share={pressure(z)} i={i} className="mt-1.5 md:mt-2" />
              </span>
              <Chip tone={pressure(z) > 0.8 ? "night" : pressure(z) > 0.5 ? "accent" : "tint"} i={i} className="justify-self-end">
                {z.pressure}
              </Chip>
            </span>
          ))}
        </span>
      </Screen>
    </>
  );
}

// What the rings carry, in the menu glyphs' hand on their 24 grid: the hose's water and the drone's batteries on the
// inner ring, and on the outer what they work with (no app: our team runs it from a desktop).
const parts = {
  water: {
    base: <path d="M5.62 15.1h12.76a6.45 6.45 0 0 1-12.76 0z" />,
    accent: <path d="M11.4 2.7a.8.8 0 0 1 1.2 0c3.45 4.1 5.8 7.4 5.9 10.8h-13c.1-3.4 2.45-6.7 5.9-10.8z" />,
  },
  power: {
    base: <path d="M8.1 5.05a1.15 1.15 0 0 0-1.2-1.97 10.05 10.05 0 0 0 0 17.84 1.15 1.15 0 0 0 1.2-1.97 7.75 7.75 0 0 1 0-13.9zm7.8 0a1.15 1.15 0 0 1 1.2-1.97 10.05 10.05 0 0 1 0 17.84 1.15 1.15 0 0 1-1.2-1.97 7.75 7.75 0 0 0 0-13.9z" />,
    accent: <path d="M12.9 5.6 8 12.35a.6.6 0 0 0 .48.95h2.72l-.62 4.6c-.08.6.7.92 1.06.43l4.4-6.4a.6.6 0 0 0-.5-.94h-2.6l1-4.95c.12-.6-.67-.94-1.04-.44z" />,
  },
  desktop: {
    base: <path d={MENU_GLYPHS.screen.base} />,
    accent: <path d="M5.25 4.5h13.5a.75.75 0 0 1 .75.75v9.25a.75.75 0 0 1-.75.75H5.25a.75.75 0 0 1-.75-.75V5.25a.75.75 0 0 1 .75-.75zM7.4 9.9v3.2h2V9.9zm3.6-1.7v4.9h2V8.2zm3.6-1.6v6.5h2V6.6z" />,
  },
  camera: {
    base: <path d="M8.9 4.5h6.2a1 1 0 0 1 .83.45l1.1 1.65h2.22A2.25 2.25 0 0 1 21.5 8.85v8.4a2.25 2.25 0 0 1-2.25 2.25H4.75a2.25 2.25 0 0 1-2.25-2.25v-8.4A2.25 2.25 0 0 1 4.75 6.6h2.22l1.1-1.65a1 1 0 0 1 .83-.45zM12 8a5 5 0 1 0 0 10 5 5 0 0 0 0-10z" />,
    accent: <path d="M12 9.6a3.4 3.4 0 1 1 0 6.8 3.4 3.4 0 0 1 0-6.8z" />,
  },
} as const;

/** One dotted ring and the tiles that ride it, `from` the top in degrees, upright as it turns. */
function Ring({ cls, items }: { cls: string; items: { name: keyof typeof parts; from: number }[] }) {
  return (
    <span className={`${s.ring} ${cls}`}>
      <span className={`${s.turn} absolute inset-0`}>
        <svg viewBox="0 0 100 100" className="size-full overflow-visible" fill="none" stroke="currentColor" strokeWidth="2.6" strokeDasharray="0 9" strokeLinecap="round">
          <circle cx="50" cy="50" r="50" vectorEffect="non-scaling-stroke" />
        </svg>
        {items.map(({ name, from }, i) => (
          <span key={name} className="absolute inset-0" style={{ rotate: `${from}deg` }}>
            <span className="absolute top-0 left-1/2 -translate-1/2" style={{ rotate: `${-from}deg` }}>
              <span className={`${s.upright} block`}>
                <span className={`${s.pop} block`} style={at(i)}>
                  <Tile {...parts[name]} className={`${s.tile} rounded-[0.75rem] bg-night shadow-float`} />
                </span>
              </span>
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}

/** What comes on the trailer: rings on the water, with no white screen; the rings are the coded screen. */
function Supply() {
  return (
    <div data-ui="" data-demo="" role="img" aria-label="What works around the drone: water through the hose and spare batteries from the trailer, with the software and the obstacle camera around them. Demo data." className={`${s.supply} absolute inset-x-0 bottom-0 text-accent`}>
      <DemoTag solid className="absolute top-0 right-6 lg:right-8" />
      <span data-part="rings" className={s.centre}>
        <Ring cls={s.outer} items={[{ name: "desktop", from: 52 }, { name: "camera", from: 232 }]} />
        <Ring cls={s.inner} items={[{ name: "water", from: -42 }, { name: "power", from: 138 }]} />
        <span className={`${s.disc} ${s.pop} flex items-center justify-center rounded-pill bg-accent text-white`} style={at(0)}>
          <DroneGlyph className="size-[56%]" />
        </span>
      </span>
    </div>
  );
}

/** Between visits: the trailer packed, the drone aboard, and the sun on its way round to the next one. */
function Between({ live }: { live: boolean }) {
  const p = rowPanels.betweenCleans;
  return (
    <>
      <Drawing viewBox="-165 -122 330 123" rest={!live} className={`${s.picture} h-auto w-full`}>
        <path d="M-150 0A150 112 0 0 1 150 0" strokeWidth="2.4" strokeDasharray="0 9" stroke="var(--d-soft)" />
        <path d="M-165 0H165" stroke="var(--d-line)" />
        <Trailer x={-20} y={0} scale={0.98} load="packed" />
      </Drawing>
      <Screen label={p.label} title={p.title} sub={p.sub} className="-mx-2 h-[12.5rem] lg:mx-0">
        <span className="mt-4 flex gap-2">
          {p.rows.map((r, i) => (
            <Chip key={r} tone={i ? "tint" : "accent"} i={i}>
              {r}
            </Chip>
          ))}
        </span>
        <Meter share={0.62} i={1} className="mt-5" />
        <span className="mt-3 flex items-baseline justify-between text-caption leading-tight">
          <span className="text-muted">{p.next}</span>
          <span className="font-medium">{project.nextClean}</span>
        </span>
      </Screen>
    </>
  );
}

// The house, with the trailer pulled up beside it and the drone over the two.
const BESIDE = { x: 80, y: 0, scale: 0.8 };
const OVER = { x: 66, y: -96, scale: 0.24 };
const UP = hosePath(reelAt(BESIDE), hoseAt(OVER), 6);

/** At a house: the trailer beside it, the hose up to the drone, and the parts of the house we were asked to wash. */
function AtHouse({ live }: { live: boolean }) {
  const p = rowPanels.request;
  return (
    <>
      <Drawing viewBox="-165 -122 330 123" rest={!live} className={`${s.picture} h-auto w-full`}>
        <House x={-66} y={0} scale={0.6} />
        <path d="M-165 0H165" stroke="var(--d-line)" />
        <Trailer {...BESIDE} load="out" />
        <path d={UP} stroke="var(--d-line)" strokeWidth="4" />
        <path d={UP} stroke="var(--color-white)" strokeWidth="1.5" className={s.flow} />
        <Drone {...OVER} />
      </Drawing>
      <Screen label={p.label} title={p.title} sub={p.sub} className="-mx-2 h-[12.5rem] lg:mx-0">
        <span className="mt-3 flex flex-col">
          {p.rows.map((r, i) => (
            <span key={r} className="flex items-center gap-2.5 border-b border-line py-2 text-caption leading-tight last:border-b-0">
              <span className={`${s.pop} flex`} style={at(i)}>
                <Tick />
              </span>
              {r}
            </span>
          ))}
        </span>
      </Screen>
    </>
  );
}

/** The solar rows on their interval, over the field itself (PanelTexture's sun and panels). */
function Rows() {
  const p = rowPanels.rowSchedule;
  return (
    <Screen night label={p.label} title={p.title} sub={solarProject.name} className="-mx-2 h-[13.5rem] lg:mx-0">
      <span className="mt-4 flex flex-col gap-2">
        {solarZones.map((z, i) => {
          const washed = i < p.washed;
          return (
            <span key={z.id} className="grid grid-cols-[2.75rem_minmax(0,1fr)_4.25rem] items-center gap-x-3 text-caption leading-tight">
              <span className="font-medium">{z.name}</span>
              <Meter share={washed ? 1 : 0} i={i} />
              <Chip tone={washed ? "accent" : "tint"} i={i} className="w-full">
                {washed ? p.states.washed : p.states.queued}
              </Chip>
            </span>
          );
        })}
      </span>
    </Screen>
  );
}

const scenes: Record<Card["id"], (p: { live: boolean }) => ReactNode> = { route: Route, supply: Supply, between: Between, house: AtHouse, rows: Rows };
const textures: Partial<Record<Card["id"], { motif: Motif; tone: string }>> = {
  route: { motif: "spray", tone: "text-accent-on-dark" },
  supply: { motif: "stream", tone: "text-accent" },
  rows: { motif: "field", tone: "text-accent-on-dark" },
};

/**
 * A panel's own gate: its scene assembles once, when a third of the screen has come into view. Only what lies
 * below the fold as the page hydrates ever waits ("hidden"); the server's render, a panel already on screen and
 * reduced motion stand finished ("shown").
 */
function useArrival(root: RefObject<HTMLElement | null>): RevealPhase {
  const reduce = usePrefersReducedMotion();
  const [phase, setPhase] = useState<RevealPhase>("shown");
  useEffect(() => {
    const el = root.current?.querySelector("[data-demo]");
    if (!el || reduce) return;
    let first = true;
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1];
        const wasFirst = first;
        first = false;
        if (wasFirst && e.boundingClientRect.top >= window.innerHeight) setPhase("hidden");
        else if (wasFirst) io.disconnect();
        else if (e.intersectionRatio >= 0.3) {
          setPhase("visible");
          io.disconnect();
        }
      },
      { threshold: [0, 0.3] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [root, reduce]);
  return reduce ? "shown" : phase;
}

/** One panel, one link: its tile and arrow, its title (the link's ::after covers the panel), its scene and the
 *  texture behind it. What moves in it moves only while it is on screen in a visible tab. */
function Panel({ card, index, track }: { card: Card; index: number; track: boolean }) {
  const [ref, onScreen] = useOnScreen<HTMLLIElement>("0px", track ? 0.5 : 0);
  const visible = usePageVisible();
  const phase = useArrival(ref);
  const live = onScreen && visible;
  const Scene = scenes[card.id];
  const texture = textures[card.id];
  const glyph = MENU_GLYPHS[card.icon];
  const wide = index < 2;
  return (
    <li
      ref={ref}
      data-ground={card.ground}
      data-panel={card.id}
      data-phase={phase}
      data-live={live ? "" : undefined}
      style={{ "--d": `${(wide ? index : index - 2) * 110}ms` } as CSSProperties}
      className={`${s.panel} @container relative isolate flex h-[33rem] w-[18.75rem] shrink-0 snap-start flex-col overflow-hidden rounded-panel px-6 pt-6 md:w-auto lg:px-8 lg:pt-8 ${wide ? "lg:h-[33.75rem]" : "lg:h-[30rem]"} ${grounds[card.ground]} ${spans[card.id]}`}
    >
      <div aria-hidden="true" className={`${s.ground} absolute inset-0 -z-10`} />
      {texture ? <PanelTexture motif={texture.motif} live={live} className={`${s.texture} -z-10 ${texture.tone}`} /> : null}
      <div className="flex items-start justify-between">
        <Tile base={<path d={glyph.base} />} accent={<path d={glyph.accent} />} className={`size-10 rounded-[0.625rem] ${card.ground === "night" ? "bg-white/10" : "bg-night"}`} />
        <svg viewBox="0 0 20 20" aria-hidden="true" className={`${s.arrow} size-5`} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3.500 10h13M11.500 5l5 5-5 5" />
        </svg>
      </div>
      <h3 data-part="title" data-card-title="" className={`em-accent mt-5 self-start lg:mt-6 ${titles[wide ? "wide" : "card"]}`}>
        <Link
          href={card.href}
          className="after:absolute after:inset-0 after:z-10 after:rounded-panel after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-3 focus-visible:after:outline-solid focus-visible:after:outline-focus"
        >
          {card.first}
          <br />
          {card.rest}
          <em>{card.em}</em>
        </Link>
      </h3>
      <div className="relative mt-auto">
        <Scene live={live} />
      </div>
    </li>
  );
}

/**
 * The bento after the reasons: five linked panels, each a scene of its own over a small coded screen, their
 * grounds on the diagonal from night to night. Water, sun and the supply's rings keep moving behind the screens
 * (PanelTexture and the module's own loops); the screens assemble once as they arrive. Two over three from 1024,
 * and below 768 a row of tall panels to swipe, with a pager. Nothing in a screen is a heading.
 */
export function PlatformBento() {
  const track = useMediaQuery("(max-width: 767.98px)");
  const hydrated = useHydrated();
  const reduce = usePrefersReducedMotion();
  const ref = useRef<HTMLUListElement>(null);
  const { index, positions } = usePager(ref, bento.cards.length, track);
  const go = (to: number) => stepTrack(ref.current, to, reduce);
  return (
    <Band id="one-system" tone="paper" labelledBy="one-system-heading">
      <Container>
        <SectionHead id="one-system-heading" layout="center" headline={bento.headline} emphasis={bento.emphasis} breakBefore intro={bento.intro} />
        <ul
          ref={ref}
          id="one-system-track"
          // A Tab stop while it is a row, so the arrow keys move it; the grid has none once the page is hydrated.
          tabIndex={hydrated && !track ? undefined : 0}
          aria-label={hydrated && !track ? undefined : bento.track}
          onKeyDown={(e) => {
            if (track) pagerKeys(e, index, positions, go);
          }}
          className="no-scrollbar mt-(--head-gap) -mr-(--bleed) -mb-2 -ml-2 flex snap-x snap-mandatory scroll-pl-2 gap-4 overflow-x-auto pr-(--bleed) pb-2 pl-2 focus-visible:-outline-offset-2 md:m-0 md:mt-(--head-gap) md:grid md:grid-cols-2 md:overflow-visible md:p-0 lg:grid-cols-12"
        >
          {bento.cards.map((c, i) => (
            <Panel key={c.id} card={c} index={i} track={track} />
          ))}
        </ul>
        <Pager trackId="one-system-track" index={index} positions={positions} count={bento.cards.length} go={go} noun="part" className="mt-4 md:hidden" />
        <p className="mx-auto mt-6 max-w-none text-center text-small text-muted md:mt-8">{bento.note}</p>
      </Container>
    </Band>
  );
}
