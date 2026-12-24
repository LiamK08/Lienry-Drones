import { homesPage, landlordStory } from "@/content/homes";
import { australiaStats } from "@/content/stats";
import { StreetFigures } from "@/components/blocks/FiguresPanel";
import { StreetDrone } from "@/components/blocks/FigureStreets";
import { CITED_NOTE, pickStats } from "@/components/sections/StatBand";
import { RequestStage } from "@/components/solutions/RequestStage";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Headline } from "@/components/ui/SectionHead";
import styles from "./RequestStory.module.css";

/**
 * /homes-and-rentals' own section, one landscape in two bands. Above, under a sky: a clean request on a phone,
 * the house that follows it and the two clocks (RequestStage). Below, on the white ground that sky meets: the
 * two cited figures, each under the homes that draw it.
 */
export function RequestStory() {
  const { stats } = homesPage;
  return (
    <>
      <Band id="request" tone="tint" labelledBy="request-heading" className={styles.sky}>
        <Container>
          <h2 id="request-heading" className="em-accent text-display">
            <Headline text={landlordStory.headline} emphasis={landlordStory.emphasis} />
          </h2>
          <p className="mt-5 max-w-[36rem] text-lead leading-[1.55] text-fg-muted">{landlordStory.intro}</p>
          <div className="mt-10 lg:mt-12">
            <RequestStage />
          </div>
          {/* Room for the next band's drawings, which stand on the line where the sky ends. */}
          <div aria-hidden="true" className="h-48 max-lg:hidden" />
        </Container>
      </Band>
      <Band id="australia" tone="plaster" pad="feature" labelledBy="australia-heading">
        <Container>
          <div className="grid gap-12 md:grid-cols-2 md:gap-x-10 lg:grid-cols-3 lg:gap-6">
            <div className="relative flex flex-col items-start md:max-lg:col-span-2">
              <StreetDrone className="absolute bottom-[calc(100%+5.5rem)] left-0 w-full max-lg:hidden" />
              <h2 id="australia-heading" className="text-h2s">
                {stats.headline}
              </h2>
              <p className="mt-4 max-w-[20rem] text-body text-fg-muted">{stats.intro}</p>
              <Button href={stats.action.href} arrow className="mt-8">
                {stats.action.label}
              </Button>
            </div>
            <StreetFigures items={pickStats(australiaStats, ["abs-renting", "cer-rooftop"])} />
          </div>
          <p className="mt-12 max-w-[44rem] text-small text-fg-muted">{CITED_NOTE}</p>
        </Container>
      </Band>
    </>
  );
}
