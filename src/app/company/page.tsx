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
import { Band } from "@/components/ui/Band";
import { Headline } from "@/components/ui/SectionHead";

export const metadata: Metadata = pageMetadata(
  "/company",
  "Lienry Drones is a Sydney company at concept stage, building a resident cleaning drone and raising a pre-seed round.",
);

/**
 * /company, a story told loud and quiet: the night opening with its round pictures and the mission panel over its
 * foot; the story on one wide pale panel (where we are, three pictures fanned, the plan as a ruler of stages); the
 * street of glass washed round one line (PaneTowers); how we work, as three leaning cards (ValuesCards); the
 * founder's statement, lighting word by word as it scrolls (VisionBand); the pre-seed round as a light section
 * under one long drawing (RoundPanel); then the closing panel.
 */
export default function CompanyPage() {
  const { hero, mission, story, plan, vision, values, round, close, media } = companyPage;
  return (
    <>
      <BubbleHero phoneLines={{ 325: 4, 440: 3, 768: 2 }} leadLines={{ 374: 4, 581: 3, 624: 2, 768: 3 }} headline={hero.headline} emphasis={hero.emphasis} lead={hero.lead} images={hero.images} />
      <MissionPanel {...mission} />
      <Band id="story" tone="plaster" labelledBy="story-heading">
        <div data-rail="wide" className="mx-auto w-full max-w-wide">
          <div className="rounded-panel bg-tint px-6 py-12 md:px-10 md:py-16 lg:px-16 lg:pb-24 lg:pt-20 xl:px-24">
            <div className="grid gap-6 lg:grid-12 lg:items-end lg:gap-y-0">
              <h2 id="story-heading" className="em-accent text-display text-balance lg:col-span-7">
                <Headline text={story.headline} emphasis={story.emphasis} />
              </h2>
              <p className="max-w-[36rem] text-body leading-[1.6] text-pretty text-fg-muted lg:col-span-5 lg:pb-2">{story.where}</p>
            </div>
            <div className="mt-14 lg:mt-20">
              <PictureFan pictures={story.pictures} />
            </div>
            <div className="mt-16 lg:mt-24">
              <PlanTimeline id="plan" label={plan.label} stages={plan.stages} />
            </div>
          </div>
        </div>
      </Band>
      <PaneTowers />
      <ValuesCards id="values" headline={values.headline} lead={values.lead} pictures={values.pictures} items={values.items} />
      <VisionBand id="vision" {...vision} />
      <RoundPanel id="round" {...round} facts={round.facts} media={media} />
      <AccentPanel id="closing" headline={close.headline} action={close.action} secondary={close.secondary} />
    </>
  );
}
