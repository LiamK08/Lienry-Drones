import { homesPage, landlordStory } from "@/content/homes";
import { australiaStats } from "@/content/stats";
import { FiguresPanel } from "@/components/blocks/FiguresPanel";
import { LandlordAppFrame } from "@/components/home/LandlordStory";
import { CITED_NOTE, pickStats } from "@/components/sections/StatBand";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Headline } from "@/components/ui/SectionHead";

/** /homes-and-rentals' own section: the app demo, the house that follows it, and the two cited figures. */
export function AppAnywhere() {
  const { stats } = homesPage;
  return (
    <>
      <Band id="app" tone="tint" labelledBy="app-heading">
        <Container>
          <h2 id="app-heading" className="em-accent text-display">
            <Headline text={landlordStory.headline} emphasis={landlordStory.emphasis} />
          </h2>
          <p className="mt-6 max-w-[36rem] text-lead leading-[1.55] text-fg-muted">{landlordStory.intro}</p>
          <div className="mt-12">
            <LandlordAppFrame />
          </div>
        </Container>
      </Band>
      <Band id="australia" tone="plaster" labelledBy="australia-heading">
        <Container>
          <h2 id="australia-heading" className="text-h2">
            {stats.headline}
          </h2>
          <p className="mt-4 text-body text-fg-muted">{stats.intro}</p>
          <div className="mt-10">
            <FiguresPanel items={pickStats(australiaStats, ["abs-renting", "cer-rooftop"])} />
          </div>
          <p className="mt-6 text-small text-fg-muted">{CITED_NOTE}</p>
          <Button href={stats.action.href} arrow className="mt-8">
            {stats.action.label}
          </Button>
        </Container>
      </Band>
    </>
  );
}
