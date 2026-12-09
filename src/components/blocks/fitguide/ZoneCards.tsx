import type { fitCheckPage } from "@/content/tools";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { RevealItem, RevealList } from "@/components/ui/Reveal";
import { SectionHead } from "@/components/ui/SectionHead";
import { verdicts, zones, zoneTone, type Zone } from "../fitcheck/model";
import { UpLink, type Back } from "./UpLink";

type Means = (typeof fitCheckPage)["means"];

/**
 * The check's three zones as one bar, in the live sheet's proportions (from its own thresholds): this
 * card's zone lit in its status tone, the other two a quiet hairline grey. The tones are status tones,
 * never accents. Decoration: the range beside it says the same in words.
 */
function ZoneKey({ at }: { at: Zone }) {
  return (
    <div aria-hidden="true" className="flex h-1.5 gap-0.5 overflow-hidden rounded-pill">
      {zones.map((z, i) => (
        <span
          key={z.id}
          style={{ flexBasis: `${(zones[i + 1]?.from ?? 100) - z.from}%` }}
          className={`h-full min-w-0 grow ${z.id === at ? `${zoneTone[z.id].fill} forced-colors:bg-[Highlight]` : "bg-hairline forced-colors:bg-[GrayText]"}`}
        />
      ))}
    </div>
  );
}

/**
 * What each result means, under the question rows (/fit-check), on white: a centred heading and lead
 * over three cards on the mist ground, one per zone of the check, three across from 1024 and stacked
 * below it. Each card is the zone's bar, its range, the verdict's title at the card-title step, what it
 * means, a hairline, what to do next and one link. The cards rise in once as the grid enters the view
 * (RevealList), nothing under reduced motion; they have no hover of their own. A centred line under
 * them leads back up to the check.
 */
export function ZoneCards({ id, means, back }: { id: string; means: Means; back: Back }) {
  return (
    <Band id={id} tone="plaster" labelledBy={`${id}-heading`}>
      <Container>
        <SectionHead id={`${id}-heading`} layout="center" size="h2s" headline={means.headline} intro={means.lead} />
        <RevealList animate className="mt-(--head-gap) grid gap-5 lg:grid-cols-3 lg:gap-6">
          {means.cards.map((card) => {
            const verdict = verdicts.find((v) => v.zone === card.zone);
            if (!verdict) return null;
            return (
              <RevealItem key={card.zone} className="flex flex-col rounded-card bg-mist p-6 md:p-8">
                <ZoneKey at={verdict.zone} />
                <p className="mt-5 text-small text-muted tabular-nums">{card.range}</p>
                <h3 className="mt-2 text-h3 text-balance text-ink">{verdict.title}</h3>
                <p className="mt-4 text-body text-fg-muted">{card.body}</p>
                <div className="mt-auto pt-6">
                  <div className="border-t border-line pt-5">
                    <p className="text-small font-medium text-accent">{means.next}</p>
                    <p className="mt-1 text-body text-ink">{card.next}</p>
                    <Button href={card.link.href} variant="tertiary" arrow className="mt-2">
                      {card.link.label}
                    </Button>
                  </div>
                </div>
              </RevealItem>
            );
          })}
        </RevealList>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-2 text-small text-fg-muted">
          <p>{means.unsure}</p>
          <UpLink back={back} />
        </div>
      </Container>
    </Band>
  );
}
