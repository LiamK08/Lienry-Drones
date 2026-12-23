import type { Metadata } from "next";
import { companyPage } from "@/content/company";
import { pageMetadata } from "@/lib/site";
import { AccentPanel } from "@/components/blocks/AccentPanel";
import { BubbleHero } from "@/components/blocks/BubbleHero";
import { MissionPanel } from "@/components/company/MissionPanel";
import { PaneTowers } from "@/components/company/PaneTowers";
import { PictureFan } from "@/components/company/PictureFan";
import { PlanTimeline } from "@/components/company/PlanTimeline";
import { RoundPanel } from "@/components/company/RoundPanel";
import { ValuesCards } from "@/components/company/ValuesCards";
import { VisionBand } from "@/components/company/VisionBand";
import { Band, Container } from "@/components/ui/Band";
import { Headline } from "@/components/ui/SectionHead";

export const metadata: Metadata = pageMetadata(
  "/company",
  "Lienry Drones is a Sydney company at concept stage, building a resident cleaning drone and raising a pre-seed round.",
);

/**
 * /company: the tinted hero with round pictures around the headline; the story as one pale panel on the
 * rail (its heading in columns 1-5 beside where we are in 7-12, three framed pictures fanned, the plan as
 * a ruler of stages); Liam's statement on a night panel over a darkened still, lighting word by word as it
 * scrolls (VisionBand); how we work, the three values as tilted cards (ValuesCards); the pre-seed round as
 * a night panel of tiles on paper (RoundPanel: who replies, three facts from the round, the media line
 * beside the investor action); then the closing panel with its two steps.
 */
export default function CompanyPage() {
  const { hero, mission, story, plan, vision, values, round, close, media } = companyPage;
  return (
    <>
      <BubbleHero phoneLines={{ 325: 4, 440: 3, 768: 2 }} leadLines={{ 374: 4, 581: 3, 624: 2, 768: 3 }} headline={hero.headline} emphasis={hero.emphasis} lead={hero.lead} images={hero.images} />
      <MissionPanel {...mission} />
      <Band id="story" tone="plaster" labelledBy="story-heading">
        <Container>
          <div className="rounded-panel bg-tint px-6 py-12 md:px-10 lg:px-[4.5rem] lg:pt-16 lg:pb-24">
            <div className="grid gap-6 lg:grid-12 lg:items-start lg:gap-y-0">
              <h2 id="story-heading" className="em-accent text-h2s text-balance lg:col-span-5">
                <Headline text={story.headline} emphasis={story.emphasis} />
              </h2>
              <p className="max-w-[36rem] text-lead leading-[1.55] text-fg-muted lg:col-span-6 lg:col-start-7">{story.where}</p>
            </div>
            <div className="mt-14 lg:mt-20">
              <PictureFan pictures={story.pictures} />
            </div>
            <div className="mt-16 lg:mt-24">
              <PlanTimeline id="plan" label={plan.label} stages={plan.stages} />
            </div>
          </div>
        </Container>
      </Band>
      <PaneTowers />
      <ValuesCards id="values" headline={values.headline} lead={values.lead} glyphs={values.glyphs} items={values.items} />
      <VisionBand id="vision" {...vision} />
      <RoundPanel id="round" {...round} facts={round.facts} media={media} />
      <AccentPanel id="closing" headline={close.headline} action={close.action} secondary={close.secondary} />
    </>
  );
}
