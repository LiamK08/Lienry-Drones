import type { fitCheckPage } from "@/content/tools";
import { Drawing, Facade, Drone, hoseAt, hosePath, Trailer, reelAt } from "@/components/drawings/kit";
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

const grounds: Record<Zone, string> = { low: "bg-paper", mid: "bg-tint", high: "bg-accent" };
const TOWER = { y: 80, w: 132, h: 111, cols: 6, rows: 5 } as const;
const DRONE = { x: 290, y: 116, scale: 0.64 } as const;
const blocks = (list: number[][]) => list.map(([x, y, w]) => `M${x} 191V${y}h${w}V191z`).join("");
/** The buildings around it, and the same street running on either side for a wide card. */
const CITY = blocks([[-14, 74, 44], [36, 116, 34], [76, 92, 40], [262, 102, 36], [304, 70, 42], [352, 122, 30]]);
const STREET = CITY + blocks([[122, 118, 36], [164, 84, 42], [212, 128, 44]]);

/**
 * The building each result describes, drawn as the check draws an answer: a No is a dotted outline, a Partly is
 * dashed in amber, a Yes is solid. Nothing of the first is settled yet; the second is part washed, the room for our
 * trailer in question; the third is all glass, our trailer beside it and the drone at work.
 */
function ZoneArt({ at }: { at: Zone }) {
  const x = at === "high" ? 64 : 92;
  const trailer = { x: at === "high" ? 300 : 278, y: 191, scale: 0.5 } as const;
  const hose = hosePath(reelAt(trailer), hoseAt(DRONE), 10);
  return (
    <div className={`h-48 overflow-hidden ${grounds[at]}`}>
      <Drawing rest ground={at === "high" ? "accent" : "light"} viewBox="0 0 384 192" preserveAspectRatio="xMidYMax meet" className="size-full overflow-visible">
        {[-396, 0, 396].map((dx) => (
          <path key={dx} d={dx ? STREET : CITY} transform={`translate(${dx} 0)`} fill="var(--d-soft)" fillOpacity={at === "high" ? 0.22 : 0.3} />
        ))}
        <path d="M-800 191h2000" stroke="var(--d-soft)" />
        <g strokeDasharray={at === "low" ? "1.5 5" : undefined}>
          <rect x={x} y={TOWER.y} width={TOWER.w} height={TOWER.h} fill={{ low: "var(--color-paper)", mid: "var(--color-white)", high: "var(--d-face)" }[at]} />
          <Facade {...TOWER} x={x} pane={(r) => (at === "high" || (at === "mid" && r < 3) ? "glass" : at === "mid" ? "dull" : "off")} floors={at !== "low"} />
        </g>
        <g strokeDasharray={{ low: "1.5 5", mid: "5 4", high: undefined }[at]} className={{ low: "[&>g]:stroke-fit-no-bar", mid: "[&>g]:stroke-debris", high: "" }[at]}>
          <Trailer {...trailer} load={at === "high" ? "out" : "in"} />
        </g>
        {at === "high" ? (
          <>
            <path d={hose} strokeWidth="5" stroke="var(--color-accent)" />
            <path d={hose} strokeWidth="2" stroke="var(--d-water)" />
            <Drone {...DRONE} spray reach={26} />
          </>
        ) : null}
      </Drawing>
    </div>
  );
}

/**
 * What each result means, under the question rows (/fit-check), on white: a centred heading and lead
 * over three framed cards, one per zone of the check, three across from 1024 and stacked below it. Each card opens
 * on the building it describes (ZoneArt), then the zone's bar, its range, the verdict's title at the card-title
 * step, what it means, a hairline, what to do next and one link. The cards rise in once as the grid enters the view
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
              <RevealItem key={card.zone} className="flex flex-col overflow-hidden rounded-card border border-line bg-white">
                <ZoneArt at={verdict.zone} />
                <div className="flex grow flex-col p-6 md:p-8">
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
