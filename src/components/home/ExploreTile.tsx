"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { ExploreCard, ExploreStill } from "@/content/home";
import { Picture } from "@/components/ui/Picture";
import { CostMini, FitMini, PaneWash } from "@/components/home/ExploreMinis";
import { getImage } from "@/lib/media";
import s from "./Explore.module.css";

export type TileView = "all" | "quad" | "pair";

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8h10M8.5 3.5 13 8l-4.5 4.5" />
    </svg>
  );
}

/** A frame's width and height at 1200 and on a phone, for the pixels a still asks for. */
type Frame = [desk: [number, number], phone: [number, number]];
const FRAMES = { lead: [[894, 560], [350, 380]], small: [[384, 290], [300, 290]], half: [[588, 420], [300, 290]], wide: [[800, 496], [350, 380]], round: [[208, 208], [168, 168]], roundWide: [[560, 560], [280, 280]] } satisfies Record<string, Frame>;

/** A still set in its frame by its subject (Explore.module.css, .crop), so one pair of numbers serves every size. */
function Still({ image, frame, overlay }: { image: ExploreStill; frame: Frame; overlay?: ReactNode }) {
  const asset = getImage(image.id);
  const ratio = asset?.width && asset.height ? asset.width / asset.height : 1.5;
  const px = ([w, h]: [number, number]) => `${Math.round(Math.max(w, h * ratio) * image.zoom)}px`;
  return (
    <span className={s.crop} style={{ "--ratio": ratio.toFixed(4), "--zoom": image.zoom, "--fx": image.focus[0], "--fy": image.focus[1] } as CSSProperties}>
      <Picture id={image.id} alt="" fit="fill" rounded="none" zoom overlay={overlay} sizes={`(min-width: 1024px) ${px(frame[0])}, ${px(frame[1])}`} className="absolute inset-0" />
    </span>
  );
}

// A title's step, by where its card stands.
const small = "text-[length:var(--text-card)] leading-[1.16] tracking-[-0.02em]";
const titles = { all: small, quad: `${small} lg:text-h3`, pair: "text-h1 lg:text-h2" };

export type TileProps = {
  id: string;
  kind: ExploreCard["kind"];
  title: string;
  href: string;
  action: string;
  /** The foot's muted right-hand word. */
  tag?: string;
  /** Its still, set by its subject; without one the tile draws its tool (the calculator's columns, the fit check). */
  image?: ExploreStill;
  view?: TileView;
  /** The spread's first card, larger. */
  lead?: boolean;
};

/**
 * The site's picture tile: one link, its picture (or drawing) running from the top edge and dissolving into the
 * tile's own ground, where the words stand. Home's Explore spread and the solution pages' last row share it.
 */
export function ExploreTile({ view = "all", lead = false, ...card }: TileProps) {
  const note = card.kind === "Notes";
  const tool = card.kind === "Tools";
  const size = view === "pair" ? titles.pair : lead ? (view === "quad" ? "text-h1 lg:text-h3" : "text-h1") : note ? "text-[2.125rem] leading-[1.08] tracking-[-0.03em]" : titles[view];
  const frame = note ? (view === "pair" ? FRAMES.roundWide : FRAMES.round) : view === "pair" ? FRAMES.wide : view === "quad" ? (lead ? ([FRAMES.half[0], FRAMES.lead[1]] as Frame) : FRAMES.half) : lead ? FRAMES.lead : FRAMES.small;
  return (
    <Link href={card.href} data-kind={note ? "note" : tool ? "tool" : "render"} className={`group group/card link-card ${s.card}`}>
      <span className={s.face}>
        <span className={s.art}>
          {card.image ? <Still image={card.image} frame={frame} overlay={card.id === "company" ? <PaneWash /> : undefined} /> : card.id === "calculator" ? <CostMini /> : <FitMini />}
        </span>
        <span className={s.copy}>
          <span className={`block text-balance font-display ${size}`}>{card.title}</span>
          <span className={`${s.foot} text-small`}>
            <span className={s.go}>
              <span aria-hidden="true" className={s.disc}>
                <Arrow />
                <Arrow />
              </span>
              {card.action}
            </span>
            {card.tag ? <span className={s.tag}>{card.tag}</span> : null}
          </span>
        </span>
      </span>
    </Link>
  );
}
