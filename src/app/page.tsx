import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { Intro } from "@/components/home/Intro";
import { Strip } from "@/components/home/Strip";
import { ScanStory } from "@/components/home/ScanStory";
import { FilmFrame } from "@/components/home/FilmFrame";
import { ExpandCards } from "@/components/home/ExpandCards";
import { PlatformBento } from "@/components/home/PlatformBento";
import { FactRow } from "@/components/home/FactRow";
import { WhyFit } from "@/components/home/WhyFit";
import { SystemCards } from "@/components/home/SystemCards";
import { Explore } from "@/components/home/Explore";
import { SafetyPanel } from "@/components/home/SafetyPanel";
import { FaqForm } from "@/components/home/FaqForm";
import { Finale } from "@/components/home/Finale";
import { brand, pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata("/", brand.description);

/**
 * Home: on a session's first visit the intro (drones build the mark, then the paper fades into the
 * film), then the film, the strip of what it is designed for, the scan story (one building scanned,
 * planned, washed, checked and recorded as the page scrolls), the framed film, five expanding reasons, the
 * bento of the system's parts, the cited figures drawn, the fit check, three settings, the explore band,
 * the safety sheet, the questions, and the booking finale that runs into the footer.
 */
export default function HomePage() {
  return (
    <>
      <Intro />
      <Hero />
      <Strip />
      <ScanStory />
      <FilmFrame />
      <ExpandCards />
      <PlatformBento />
      <FactRow />
      <WhyFit />
      <SystemCards />
      <Explore />
      <SafetyPanel />
      <FaqForm />
      <Finale />
    </>
  );
}
