import type { CSSProperties } from "react";
import Link from "next/link";
import { footer } from "@/lib/site";
import { Picture } from "@/components/ui/Picture";
import { RevealGate } from "@/components/ui/Reveal";
import { Wordmark } from "@/components/ui/Wordmark";
import { HomeLink } from "@/components/site/HomeLink";
import s from "./Footer.module.css";

// The round pictures that drift across the top of the footer, the brightest of the renders (none of the night
// docks: on this ground they were holes). Each one's still, its diameter and how far it sits below the row's top
// edge from 768 (54% of both below that) and, where the subject is off centre, its crop.
const CIRCLES: readonly { id: string; d: number; y: number; pos?: string }[] = [
  { id: "p1-tower", d: 19, y: 0, pos: "50% 42%" },
  { id: "p4-rental", d: 15, y: 3.5, pos: "50% 14%" },
  { id: "s4-scan", d: 17.5, y: 1 },
  { id: "y2-story-panels", d: 14, y: 5, pos: "50% 30%" },
  { id: "co1-company", d: 18, y: 0.5, pos: "42% 50%" },
  { id: "so2-solar-closeup", d: 13.5, y: 4.5, pos: "68% 50%" },
  { id: "ho1-homes-hero", d: 16.5, y: 1.5, pos: "46% 50%" },
  { id: "f1-tether", d: 15.5, y: 3 },
];

function Circles({ hidden }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-start gap-5 pr-5 md:gap-10 md:pr-10">
      {CIRCLES.map((c, i) => (
        <li
          key={c.id}
          style={{ "--d": `${c.d}rem`, "--y": `${c.y}rem`, "--i": i } as CSSProperties}
          // The first set arrives one by one (globals.css, the footer's round pictures); the copy that
          // follows it in from the right is simply there.
          className={`mt-[calc(var(--y)*0.54)] size-[calc(var(--d)*0.54)] shrink-0 overflow-hidden rounded-pill md:mt-(--y) md:size-(--d) ${hidden ? "" : "foot-circle"}`}
        >
          <Picture id={c.id} alt="" aspect="1/1" rounded="none" position={c.pos} sizes="(min-width: 768px) 304px, 164px" />
        </li>
      ))}
    </ul>
  );
}

// Small grey heads over the link groups and the Ask AI row.
const head = "text-caption font-medium leading-[1.2] text-muted-on-dark";

/**
 * The footer, a night sheet with the panel's corners on top (20px). Behind the corners, a 20px ground strip
 * (aria-hidden, no flow height) takes the tone of the band the page ends on (globals.css), so a corner never
 * shows a white notch. In the sheet: a row of round pictures drifting slowly across the top (they arrive one by
 * one, once, when the row first scrolls into view, and hold under the pointer), then, on the page's rail, the
 * tagline in Inter italic with one row of "Ask AI about Lienry" pills at the right (names, never the
 * assistants' marks), four link columns under small grey headings (two by two on phones), a hairline and the
 * copyright line. Last, the logo the width of the rail (the link home; it builds on hover or focus as in the
 * intro), in the accent's light coming up from the foot of the page. Under reduced motion the row stands still.
 */
export function Footer() {
  return (
    <>
      <div aria-hidden="true" data-foot-ground="" className="-mb-5 h-5" />
      <FooterSheet />
    </>
  );
}

function FooterSheet() {
  return (
    <footer data-tone="ink" className="on-dark relative isolate overflow-hidden rounded-t-panel bg-night text-white">
      <div aria-hidden="true" className={s.glow} />
      <RevealGate aria-hidden="true" className="flex overflow-hidden pt-12 md:pt-16">
        <div className="marquee flex w-max hover:[animation-play-state:paused] [animation-duration:30s] md:[animation-duration:70s]">
          <Circles />
          <Circles hidden />
        </div>
      </RevealGate>

      {/* The content rail: the Container's 75rem inside the page margin, the left edge of every band above
          (the reference's footer follows its content, not its wider header bar). */}
      <div className="page-x mt-10 md:mt-12">
        <div className="mx-auto w-full max-w-grid">
          <div className="grid gap-y-8 lg:grid-cols-4 lg:items-end lg:gap-x-6">
            <div className="lg:col-span-2">
              <p className="max-w-none font-[family-name:var(--font-inter-italic)] text-[1.25rem] italic tracking-[-0.015em] md:text-[1.5rem]">{footer.tagline}</p>
            </div>
            {/* Ask an AI assistant about Lienry: text pills, on one row at the right, each opening its assistant with the question filled in. */}
            <div className="lg:col-span-2 lg:justify-self-end">
              <p id="footer-ask-ai" className={head}>
                {footer.askAi.label}
              </p>
              <ul aria-labelledby="footer-ask-ai" className="mt-3 flex flex-wrap gap-2">
                {footer.askAi.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Ask ${l.label} about Lienry (opens in a new tab)`}
                      className="flex h-8 items-center rounded-pill border border-white/10 bg-white/[0.05] px-3 text-[0.75rem] text-white/85 transition-[background-color,border-color,color] duration-200 hover:border-white/30 hover:bg-white/[0.1] hover:text-white"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <nav aria-label="Footer" className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
            {footer.groups.map((g) => (
              <div key={g.id}>
                <p id={`footer-${g.id}`} className={head}>
                  {g.heading}
                </p>
                <ul aria-labelledby={`footer-${g.id}`} className="mt-3 flex flex-col gap-3">
                  {g.links.map((l) => (
                    <li key={l.href} className="leading-[1.3]">
                      <Link href={l.href} className="text-[0.9375rem] leading-[1.3] text-white transition-[color] duration-200 hover:text-white/70">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="mt-10 flex flex-col gap-3 border-t border-white/[0.08] pt-6 md:flex-row md:items-center md:justify-between">
            <p className="text-small text-muted-on-dark">{footer.legal}</p>
            <ul className="flex flex-col gap-2 md:flex-row md:items-center md:gap-0">
              {footer.legalLinks.map((l, i) => (
                <li key={l.href} className="flex items-center">
                  {i ? <span aria-hidden="true" className="mx-[1.125rem] hidden h-5 w-px bg-white/15 md:block" /> : null}
                  <Link href={l.href} className="text-small text-muted-on-dark transition-[color] duration-200 hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="pb-10 pt-14 md:pb-14 md:pt-20">
            <HomeLink aria-label="Lienry Drones home" data-mark-host="" className="block rounded-hard">
              {/* The trace in the logo's own units: about 2px at either size. */}
              <Wordmark className="h-auto w-full [--mark-stroke:26px] md:[--mark-stroke:9px]" build />
            </HomeLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
