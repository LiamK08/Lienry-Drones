"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Shell, Tick } from "@/components/home/DemoPanels";
import s from "./HeroDemoCard.module.css";

type Foot = { label: string; value: string } | { button: string };

/** One of the split hero's three cards, coded from the software's demo model. Demo data only. */
export type HeroCard =
  | {
      kind: "rows";
      /** The card's description, read as one image. */
      label: string;
      title: string;
      sub?: string;
      /** `waiting`: still to come (an empty ring, muted). */
      rows: readonly { text: string; note?: string; tone?: "accent" | "debris"; waiting?: boolean }[];
      foot?: Foot;
    }
  | {
      kind: "bars";
      label: string;
      title: string;
      sub?: string;
      /** `share`: the bar's length against the card's longest, 0 to 1. */
      rows: readonly { name: string; note: string; share: number; tone?: "accent" | "debris" }[];
      foot?: Foot;
    }
  | {
      kind: "map";
      label: string;
      title: string;
      sub?: string;
      cols: number;
      /** One letter a pane, row by row: "w" washed, "d" debris shaded, "." still to wash. */
      cells: string;
      legend: { washed: string; debris: string };
      foot?: Foot;
    };

const i = (n: number) => ({ "--i": n }) as CSSProperties;

function FootLine({ foot, at }: { foot: Foot; at: number }) {
  return "button" in foot ? (
    <span className={`mt-auto flex h-9 items-center justify-center rounded-pill bg-accent text-caption font-medium text-white ${s.rise}`} style={i(at)}>
      {foot.button}
    </span>
  ) : (
    <span className={`mt-auto flex items-center justify-between rounded-[0.5rem] bg-paper px-2.5 py-2 text-caption leading-tight ${s.rise}`} style={i(at)}>
      <span className="text-muted">{foot.label}</span>
      <span className="font-medium">{foot.value}</span>
    </span>
  );
}

function Card({ card }: { card: HeroCard }) {
  return (
    <Shell size="card" label={card.label} title={card.title} sub={card.sub} headClassName={s.head}>
      {card.kind === "rows" ? (
        <ul className="flex flex-col">
          {card.rows.map((r, n) => (
            <li key={r.text} className={`flex items-center gap-2.5 border-b border-line py-2 text-caption leading-tight last:border-b-0 ${s.rise}`} style={i(n)}>
              <Tick tone={r.tone} waiting={r.waiting} />
              <span className={`min-w-0 flex-1 ${r.waiting ? "text-muted" : ""}`}>{r.text}</span>
              {r.note ? <span className="shrink-0 text-muted">{r.note}</span> : null}
            </li>
          ))}
        </ul>
      ) : card.kind === "bars" ? (
        <ul className="flex flex-col gap-2.5">
          {card.rows.map((r, n) => (
            <li key={r.name} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 text-caption leading-tight ${s.rise}`} style={i(n)}>
              <span className="truncate">{r.name}</span>
              <span className="text-muted">{r.note}</span>
              <span className="col-span-2 mt-1 block h-1.5 overflow-hidden rounded-pill bg-sunken forced-colors:outline forced-colors:outline-1 forced-colors:outline-[CanvasText]">
                <span className={`block h-full rounded-pill ${r.tone === "debris" ? "bg-debris" : "bg-accent"} forced-colors:bg-[CanvasText] forced-colors:[forced-color-adjust:none] ${s.grow}`} style={{ ...i(n), width: `${Math.round(r.share * 100)}%` }} />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <span className="grid gap-1" style={{ gridTemplateColumns: `repeat(${card.cols}, minmax(0, 1fr))` }}>
            {[...card.cells].map((c, n) => (
              <span key={n} className={`h-4 rounded-hard ${c === "w" ? "bg-accent" : c === "d" ? "bg-debris" : "bg-sunken"} ${s.pop}`} style={i(n)} />
            ))}
          </span>
          <span className={`mt-3 flex gap-4 text-caption leading-tight text-muted ${s.rise}`} style={i(4)}>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-hard bg-accent" />
              {card.legend.washed}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-hard bg-debris" />
              {card.legend.debris}
            </span>
          </span>
        </>
      )}
      {card.foot ? <FootLine foot={card.foot} at={card.kind === "map" ? 5 : card.rows.length} /> : null}
    </Shell>
  );
}

/**
 * The split hero's coded card: three Demo data cards taking turns over the page's still, CSS only (the
 * keyframes and their timing are in HeroDemoCard.module.css), about 10.5 seconds a loop. Nothing counts
 * or changes a figure: rows, panes and bars only arrive. It plays only while on screen in a visible tab
 * (this component sets `data-hold` otherwise, with no re-render), holds under the pointer and keyboard
 * focus, and the round button beside it pauses it for good (or plays it again). Under reduced motion, or
 * without JavaScript (where nothing could hold it), the first card stands finished, the others are not
 * drawn, and the button is hidden: there is nothing to pause.
 *
 * `className` places the card (absolute, over the still's frame); `buttonClassName` places the button.
 */
export function HeroDemoCard({ cards, className = "", buttonClassName = "" }: { cards: readonly [HeroCard, HeroCard, HeroCard]; className?: string; buttonClassName?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let onScreen = true;
    const sync = () => {
      if (onScreen && document.visibilityState === "visible") delete el.dataset.hold;
      else el.dataset.hold = "";
    };
    const io = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div ref={root} className={`pointer-events-none absolute inset-0 ${s.root}`} data-paused={paused ? "" : undefined}>
      <div data-hero-deck="" className={`pointer-events-auto absolute w-[17.5rem] ${s.deck} ${className}`}>
        {cards.map((c) => (
          <div key={c.title} className={s.card}>
            <Card card={c} />
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play the demo cards" : "Pause the demo cards"}
        className={`${s.pause} pointer-events-auto absolute flex size-9 items-center justify-center rounded-pill bg-white text-ink shadow-[0_8px_24px_-12px_rgb(0_0_0/0.45)] transition-colors duration-200 ease-instrument hover:bg-tint focus-visible:bg-tint motion-reduce:hidden ${buttonClassName}`}
      >
        <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden="true">
          {paused ? <path d="M5 3.5v9l7.5-4.5z" /> : <path d="M4.5 3.5h2.25v9H4.5zM9.25 3.5h2.25v9H9.25z" />}
        </svg>
      </button>
    </div>
  );
}
