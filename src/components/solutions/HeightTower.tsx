import { commercialPage } from "@/content/commercial";
import { Band, Container } from "@/components/ui/Band";
import { Headline } from "@/components/ui/SectionHead";

/** /commercial's own section: a tower the visitor sets to the height of their building. */
export function HeightTower() {
  const { height } = commercialPage;
  return (
    <Band id="height" tone="night" labelledBy="height-heading">
      <Container>
        <h2 id="height-heading" className="em-accent text-display text-white">
          <Headline text={height.headline} emphasis={height.emphasis} />
        </h2>
        <p className="mt-6 max-w-[36rem] text-lead leading-[1.55] text-fg-muted">{height.intro}</p>
      </Container>
    </Band>
  );
}
