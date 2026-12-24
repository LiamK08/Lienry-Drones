import type { Action } from "@/lib/types";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Headline } from "@/components/ui/SectionHead";
import { GlassWall } from "./GlassWall";
import type { HoseFrom } from "./glassWallHose";
import s from "./AccentPanel.module.css";

// The panel's band: "section" rhythm, or "close" (no top padding, 56/80 below) after a band that already ends
// with its own space.
const bandPads = { section: "", close: "pt-0 pb-14 lg:pb-20" } as const;

/** What the main ask involves, in the words its own page uses. Only the two asks a visitor may put off. */
const CHIPS: Record<string, readonly string[]> = {
  "/fit-check": ["Seven questions", "Takes a minute", "Nothing sent unless you ask"],
  "#book": ["20 minutes", "Video or phone", "Nothing booked until we confirm"],
};

/** A one-sentence line has no closing full stop (a question keeps its mark); a line of two sentences keeps
 *  both stops, so its punctuation stays even. */
const noStop = (t: string) => (/[.?!]\s/.test(t) ? t : t.replace(/\.\s*$/, ""));

/**
 * The close of every inner page: an accent panel the width of the rail holding one picture, a tower's glass face
 * the drone washes clear as the panel arrives (GlassWall.tsx). The words stand on the calm accent beside it (above it
 * below 1024): the line at the section step in white, an `emphasis` in the italic in the same white, then the main
 * ask as the white pill and the lighter `secondary` step as a white text link. Before a fit check or a call, a row
 * of small chips says what it involves.
 */
export function AccentPanel({
  id,
  headline,
  emphasis,
  action,
  secondary,
  band = "section",
  from = "roof",
}: {
  id: string;
  headline: string;
  /** The trailing phrase of `headline` (its second sentence, say), set in the italic: its payoff. */
  emphasis?: string;
  action: Action;
  /** The lighter second step beside the main ask (usually "Check your building"), as a text link. */
  secondary?: Action;
  band?: keyof typeof bandPads;
  /** Where the picture's drone works from: the dock on the roof, or our trailer (the homes page). */
  from?: HoseFrom;
}) {
  // Its last two words keep together, so no line of it is one short word.
  const pair = (t: string) => t.replace(/ (\S{1,9})$/, "\u00a0$1");
  const line = pair(noStop(headline));
  // The payoff loses its full stop where the line does (one sentence) and keeps it where the line keeps both.
  const said = emphasis && pair(emphasis);
  const em = said && (line.endsWith(said) ? said : noStop(said));
  // A payoff that is the line's second sentence starts its own line from 768.
  const ownLine = Boolean(em && /[.?!]\s*$/.test(line.slice(0, line.length - em.length)));
  const chips = CHIPS[action.href];
  return (
    <Band id={id} tone="plaster" pad={band === "section" ? "section" : "none"} labelledBy={`${id}-heading`} className={bandPads[band]}>
      <Container>
        <div className={`${s.panel} on-dark on-accent relative isolate overflow-hidden rounded-panel px-6 pt-10 md:px-12 md:pt-14 lg:flex lg:min-h-[28rem] lg:items-center lg:px-16 lg:py-14`}>
          <div className="lg:w-[44%]">
            <h2 id={`${id}-heading`} className="text-h2 text-balance text-white">
              <Headline text={line} emphasis={em} breakBefore={ownLine} />
            </h2>
            {chips ? (
              <ul className="mt-6 flex flex-wrap gap-2">
                {chips.map((c) => (
                  <li key={c} className="flex h-8 items-center gap-2 rounded-pill bg-accent-hover px-3 text-small text-white">
                    <svg viewBox="0 0 14 14" aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m3 7.500 2.600 2.500 5.400-6" />
                    </svg>
                    {c}
                  </li>
                ))}
              </ul>
            ) : null}
            <div data-actions="" className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
              <Button href={action.href} variant="glass" arrow>
                {action.label}
              </Button>
              {secondary ? (
                <Button href={secondary.href} variant="tertiary" arrow>
                  {secondary.label}
                </Button>
              ) : null}
            </div>
          </div>
          <div aria-hidden="true" className={s.space} />
          <GlassWall from={from} />
        </div>
      </Container>
    </Band>
  );
}
