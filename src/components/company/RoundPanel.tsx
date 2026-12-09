import type { Action } from "@/lib/types";
import type { MenuGlyphName } from "@/components/site/menuGlyphs";
import { MenuTile } from "@/components/site/MenuTile";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { PaneField } from "@/components/ui/PaneField";
import { keepWhole } from "@/components/ui/keepWhole";

type Fact = { glyph: MenuGlyphName; title: string; text: string };

type RoundPanelProps = {
  id: string;
  headline: string;
  /** The heading's trailing phrase, in the italic (the night's pale glass blue), if it has one. */
  emphasis?: string;
  /** Under the heading: who replies. */
  line: string;
  /** The first fact's tag: the plan's own stage tag ("Now"). */
  tag: string;
  facts: readonly Fact[];
  action: Action;
  /** The media line, beside the action under the hairline. */
  media: string;
};

/**
 * The pre-seed round (/company), as a night panel on the rail (company-round-panel): the panel corners,
 * the pane field across it with its light in the top left, and every block of text in its own positioned
 * box over it. From 1024 the heading and who replies take columns 1-5; the round's three facts are white
 * tiles in 6-12 (the card corners), the first full width with the plan's "Now" tag, the other two half
 * width under it. A hairline crosses the panel, and under it the media line sits beside the investor
 * action (its check-24 label as written). Below 1024 the tiles follow the text, two to a row from 640.
 * The tiles keep fixed ink and muted colours (not the night's role tokens), as they are white. No
 * investor names, logos, amounts or certifications.
 */
export function RoundPanel({ id, headline, emphasis, line, tag, facts, action, media }: RoundPanelProps) {
  const prefix = emphasis && headline.endsWith(emphasis) ? headline.slice(0, headline.length - emphasis.length) : null;
  return (
    <Band id={id} tone="paper" labelledBy={`${id}-heading`}>
      <Container>
        <div className="on-dark relative isolate overflow-hidden rounded-panel bg-night px-6 py-10 text-white md:px-12 md:py-14 lg:px-14">
          <PaneField tone="night" at={[0, 0]} drift={[45, 40]} className="inset-0" />
          <div className="relative grid gap-10 lg:grid-cols-12 lg:gap-x-6">
            <div className="lg:col-span-5">
              {/* keepWhole keeps "pre-seed" whole, so the heading breaks between words. */}
              <h2 id={`${id}-heading`} className="em-accent text-h2s text-balance text-white">
                {prefix !== null && emphasis ? (
                  <>
                    {prefix}
                    <em>{keepWhole(emphasis)}</em>
                  </>
                ) : (
                  keepWhole(headline)
                )}
              </h2>
              <p className="mt-4 max-w-[26rem] text-body leading-[1.6] text-fg-muted">{line}</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              {facts.map((f, i) => (
                <li key={f.title} className={`flex flex-col rounded-card bg-white p-5 text-ink md:p-6 ${i === 0 ? "sm:col-span-2" : ""}`}>
                  <div className="flex items-start justify-between gap-4">
                    <MenuTile name={f.glyph} />
                    {i === 0 ? <span className="rounded-hard bg-tint px-1.5 py-0.5 text-caption font-medium text-accent">{tag}</span> : null}
                  </div>
                  <p className="mt-5 text-body font-semibold leading-[1.5] text-ink">{f.title}</p>
                  <p className="mt-1 text-small leading-[1.5] text-muted">{f.text}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative mt-10 flex flex-col items-start gap-6 border-t border-white/15 pt-8 md:flex-row md:items-center md:justify-between lg:mt-12">
            <p className="max-w-[30rem] text-small leading-[1.5] text-fg-muted">{media}</p>
            <Button href={action.href} arrow className="shrink-0">
              {action.label}
            </Button>
          </div>
        </div>
      </Container>
    </Band>
  );
}
