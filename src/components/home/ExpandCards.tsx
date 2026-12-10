"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { benefits } from "@/content/home";
import { CardPanel, type CardPanelId } from "@/components/home/DemoPanels";
import { CardStory } from "@/components/home/CardStories";
import { Icon } from "@/components/blocks/Icon";
import { Band, Container } from "@/components/ui/Band";
import { Pager, pagerKeys, stepTrack, usePager } from "@/components/ui/Pager";
import { Picture } from "@/components/ui/Picture";
import { SectionHead } from "@/components/ui/SectionHead";
import { useHydrated, useMediaQuery } from "@/lib/hooks";

// The width from which the cards stand in one expanding row (1400): below it five resting cards cannot hold
// titles such as "Started from anywhere", so the carousel runs on to there.
const ROW = "(min-width: 87.5rem)";
// From 1200 a card's panel plays its short story (CardStories), as the reference's do; below it the
// one-scene panel plays.
const STORY = "(min-width: 75rem)";
// Where the pointer opens a card in the row (globals.css gates the row's hover rules the same way): on a
// touch screen a tap's lingering hover opens nothing; a tap opens the card it lands on (data-open, set
// here) and keyboard focus opens a card too.
const HOVER = "(hover: hover)";
/** Moves focus to the close button as a card's demo opens. */
const focusOnMount = (el: HTMLButtonElement | null) => el?.focus();

/**
 * Why Lienry: five tall cards. From 1400 they stand in one row on the header's wide rail (87rem, wider than the
 * content's 75rem), a gutter apart, and open by clip-path and translate alone, so no box moves and opening a
 * card shifts no layout (globals.css, Why Lienry's row): the card under the pointer
 * (or holding focus) widens to about 4.7 times the others over 700ms (the owner's half-speed call), its near-black left side darkens
 * in under the text, its two-line description fades in with the grow, and just after, its coded panel
 * (demo data, DemoPanels) fades in above the title and plays its short story (CardStories). Each picture is drawn once at the
 * open card's width, centred, and the card is a window onto it, so widening pans the picture out to its
 * sides instead of scaling it up. While one card is open the others' titles fade.
 *
 * Below 1400 the row is a carousel inside the rail: one card a view on phones, two from 768, with every
 * description shown, the track one Tab stop (the arrow keys move it), a round play button on each card (the
 * card's one Tab stop) that opens its panel inside the card (Escape or
 * the close button shut it, and moving to another card does too), and under the track the previous and
 * next buttons around a pager of dots that follow the scroll.
 *
 * The open card in the row is the one under a pointer that can hover, else the one holding keyboard focus,
 * in the CSS and here alike, so the panel that plays is the one in view; on a touch screen it is the one
 * holding keyboard focus, else the one last tapped (data-open, which the CSS opens there). The server
 * render (and a page without JavaScript) makes the list and every card Tab stops, so focus can open a
 * card before hydration; hydration then keeps the stops of the layout in use. The row's slides run only once it has been laid out
 * at row width (data-settled), so crossing 1400 jumps straight to the row instead of replaying them.
 */
export function ExpandCards() {
  // The card under the pointer, the card holding keyboard focus (focus-visible) and, on a touch screen,
  // the card last tapped, in the row. The open card, whose panel plays, is the hovered one where the
  // pointer can hover, else the focused one, else (on a touch screen) the tapped one, as the CSS opens
  // them (globals.css, Why Lienry's row).
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const [tapped, setTapped] = useState<number | null>(null);
  // The card whose panel is open on the carousel.
  const [shown, setShown] = useState<number | null>(null);
  const row = useMediaQuery(ROW);
  const canHover = useMediaQuery(HOVER);
  const hydrated = useHydrated();
  const open = (canHover ? hovered : null) ?? focused ?? (canHover ? null : tapped);
  const reduce = useReducedMotion() ?? false;
  const trackRef = useRef<HTMLUListElement>(null);
  const { index, positions } = usePager(trackRef, benefits.cards.length, !row);
  const [current, setCurrent] = useState(index);

  // Moving to another card closes the one shown, and so does the row taking over from the carousel (it
  // has no demo to show).
  if (current !== index) {
    setCurrent(index);
    setShown(null);
  }
  if (row && shown !== null) setShown(null);

  // The row's slides (globals.css) switch on only after a frame at row width, so the jump from the
  // carousel to the row is instant; leaving the row drops them again.
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    if (!row) {
      delete el.dataset.settled;
      return;
    }
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => {
        el.dataset.settled = "";
      });
    });
    return () => cancelAnimationFrame(id);
  }, [row]);

  const step = (to: number) => stepTrack(trackRef.current, to, reduce);

  return (
    <Band id="why" tone="plaster" labelledBy="benefits-heading">
      <Container>
        <SectionHead id="benefits-heading" layout="center" headline={benefits.headline} intro={benefits.intro} />
      </Container>
      {/* The row on the header's wide rail (87rem), as the reference's row is wider than its content: on
          the 75rem rail a resting card would be 221px, too narrow for a title such as "Started from
          anywhere". Below 1248 the two rails are the same width. */}
      <div data-rail="wide" className="mx-auto mt-(--head-gap) w-full max-w-wide">
        <ul
          ref={trackRef}
          id="why-track"
          // A Tab stop while it scrolls (the carousel, below 1400), so the arrow keys move it; the row
          // does not scroll and has none once the page is hydrated.
          tabIndex={hydrated && row ? undefined : 0}
          aria-label={benefits.headline}
          onKeyDown={(e) => {
            if (!row) pagerKeys(e, index, positions, step);
          }}
          className="why-row no-scrollbar @container -mx-2 -my-2 flex snap-x snap-mandatory scroll-px-2 gap-4 overflow-x-auto px-2 py-2 min-[87.5rem]:mx-0 min-[87.5rem]:my-0 min-[87.5rem]:gap-(--gutter) min-[87.5rem]:overflow-visible min-[87.5rem]:p-0"
        >
          {benefits.cards.map((c, i) => (
            <li
              key={c.title}
              // A Tab stop in the row (from 1400), where focus opens the card; on the carousel the card's
              // play button is its one stop. Before hydration (and without JavaScript) every card is one,
              // so the row's cards open by keyboard at any width the server could not know.
              tabIndex={!hydrated || row ? 0 : undefined}
              aria-labelledby={`why-${c.icon}`}
              aria-describedby={`why-${c.icon}-body`}
              style={{ "--i": i } as CSSProperties}
              // The CSS opens it on a touch screen once tapped (where no hover opens a card).
              data-open={row && !canHover && open === i ? "" : undefined}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered((h) => (h === i ? null : h))}
              onClick={() => row && !canHover && setTapped(i)}
              onFocus={(e) => e.target === e.currentTarget && e.currentTarget.matches(":focus-visible") && setFocused(i)}
              onBlur={() => {
                setFocused((f) => (f === i ? null : f));
                setTapped((t) => (t === i ? null : t));
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape" && shown === i) {
                  setShown(null);
                  document.getElementById(`why-${c.icon}-play`)?.focus();
                }
                // A card focused by a click has no :focus-visible until a key is pressed, when the CSS
                // opens it: read it again then, so its panel plays too.
                const li = e.currentTarget;
                if (e.target === li && focused !== i) requestAnimationFrame(() => li === document.activeElement && li.matches(":focus-visible") && setFocused(i));
              }}
              // From 1400 the li only holds its resting place in the row (globals.css, Why Lienry's row):
              // its card (.why-card) is drawn across the row and clipped to the card's window, so opening a
              // card moves no box.
              className="group relative h-[28rem] shrink-0 grow basis-full snap-start overflow-hidden rounded-card bg-night outline-offset-2 md:basis-[calc((100%-1rem)/2)] min-[87.5rem]:pointer-events-none min-[87.5rem]:h-[31.25rem] min-[87.5rem]:min-w-0 min-[87.5rem]:shrink min-[87.5rem]:basis-0 min-[87.5rem]:overflow-visible min-[87.5rem]:rounded-none min-[87.5rem]:bg-transparent"
            >
              <div className="why-card">
                {/* From 1400: the open card's width (about 54% of the row less its four gutters), centred on the card's window. */}
                <Picture
                  id={c.image.id}
                  alt={c.image.alt}
                  position={c.image.position}
                  fit="fill"
                  rounded="none"
                  sizes="(min-width: 1440px) 700px, (min-width: 1400px) calc(54vw - 78px), (min-width: 768px) 50vw, 100vw"
                  className="why-pic"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,color-mix(in_srgb,var(--color-night)_80%,transparent)_0%,color-mix(in_srgb,var(--color-night)_15%,transparent)_45%,color-mix(in_srgb,var(--color-night)_25%,transparent)_100%)]" />
                {/* From 1400 the open card's left side darkens to near-black under its text and panel. */}
                <div
                  aria-hidden="true"
                  className="why-shade hidden bg-[linear-gradient(90deg,var(--color-night)_0%,color-mix(in_srgb,var(--color-night)_85%,transparent)_14%,transparent_58%)] min-[87.5rem]:block"
                />
                <span className="why-icon text-white">
                  <Icon name={c.icon} className="size-7" />
                </span>
                <ReasonPanel
                  id={c.icon as CardPanelId}
                  title={c.title}
                  row={row}
                  shown={shown === i}
                  onShow={() => setShown(i)}
                  onHide={() => {
                    setShown(null);
                    document.getElementById(`why-${c.icon}-play`)?.focus();
                  }}
                />
                {/* The text block stands on the card's foot. From 1400 it keeps the open card's width at
                    every state, so nothing in it rewraps: the description is laid out under the title all
                    along, and a resting card's text is translated down by the description's height, so its
                    title stands on the foot; opening translates it back up as the description fades in, and
                    the panel stacks above the title, 16px clear. */}
                <div className="why-move">
                  <div className={`why-text text-white transition-opacity duration-200 motion-reduce:transition-none ${!row && shown === i ? "opacity-0" : ""}`}>
                    <div className="why-head">
                      <RowPanel id={c.icon as CardPanelId} active={row && open === i} />
                      <h3 id={`why-${c.icon}`} className="max-w-[14rem] text-h3 min-[87.5rem]:w-[min(16rem,calc(var(--why-rest)-2.5rem))] min-[87.5rem]:max-w-none">
                        {c.title}
                      </h3>
                    </div>
                    <p
                      id={`why-${c.icon}-body`}
                      className="why-desc mt-2 max-w-md text-small text-white/85"
                    >
                      {c.body}
                    </p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <Container>
        {/* Below 1400: previous, the pager and next, centred under the track. */}
        <Pager trackId="why-track" index={index} positions={positions} count={benefits.cards.length} go={step} noun="reason" className="mt-6 min-[87.5rem]:hidden" />
        <p className="mx-auto mt-4 max-w-none text-center text-caption text-muted min-[87.5rem]:mt-5">{benefits.note}</p>
      </Container>
    </Band>
  );
}

/** The open card's panel in the row (from 1400), stacked above the title. */
function RowPanel({ id, active }: { id: CardPanelId; active: boolean }) {
  const stories = useMediaQuery(STORY);
  const Panel = stories ? CardStory : CardPanel;
  return (
    <div
      aria-hidden="true"
      className="why-panel mb-4 hidden w-[17.5rem] min-[87.5rem]:block"
    >
      <Panel id={id} active={active} />
    </div>
  );
}

/**
 * A reason card's panel on the carousel (below 1400; RowPanel is the row's): a round play button opens it
 * inside the card, over the dimmed picture, with a close button; it plays while open (from 1200 its story
 * loops, CardStories).
 */
function ReasonPanel({ id, title, row, shown, onShow, onHide }: { id: CardPanelId; title: string; row: boolean; shown: boolean; onShow: () => void; onHide: () => void }) {
  const panelId = `why-${id}-panel`;
  const stories = useMediaQuery(STORY);
  const Panel = stories ? CardStory : CardPanel;
  return (
    <>
      {row ? null : (
        <>
          <button
            id={`why-${id}-play`}
            type="button"
            aria-label={`Show the demo: ${title}`}
            aria-expanded={shown}
            aria-controls={panelId}
            // While its demo is open the button is hidden behind it: out of the tab order until it closes.
            tabIndex={shown ? -1 : undefined}
            aria-hidden={shown || undefined}
            onClick={onShow}
            className={`absolute left-1/2 top-[42%] flex size-[3.75rem] min-[87.5rem]:hidden -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-pill bg-night/75 text-white transition-[background-color,opacity] duration-200 hover:bg-night/90 motion-reduce:transition-none ${shown ? "pointer-events-none opacity-0" : ""}`}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-1 size-6" fill="currentColor">
              <path d="M8 5.5v13l10.5-6.5L8 5.5Z" />
            </svg>
          </button>
          <div id={panelId} hidden={!shown} className="absolute inset-0 flex items-center justify-center bg-night/85 p-5 min-[87.5rem]:hidden">
            {shown ? (
              <>
                <Panel id={id} active />
                <button
                  ref={focusOnMount}
                  type="button"
                  aria-label={`Close the demo: ${title}`}
                  onClick={onHide}
                  className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-pill bg-white text-ink transition-[background-color] duration-200 hover:bg-paper"
                >
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                    <path d="m4 4 8 8m0-8-8 8" />
                  </svg>
                </button>
              </>
            ) : null}
          </div>
        </>
      )}
    </>
  );
}
