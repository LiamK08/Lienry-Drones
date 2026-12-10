"use client";

import { useEffect } from "react";
import { hero } from "@/content/home";
import { INTRO_END_EVENT, INTRO_REVEAL_EVENT } from "@/lib/intro";
import { FilmLayer, useFilm } from "@/components/ui/FilmMedia";
import { Headline } from "@/components/ui/SectionHead";
import { holdLines } from "@/components/blocks/holdLines";

// The headline and the support line hold their line counts on phones, measured in the web fonts and in the
// fallbacks a phone shows first (holdLines), so the font arriving never moves the bottom-anchored copy.
const headHold = holdLines({ 468: 2, 768: 1 });
const supportHold = holdLines({ 459: 3, 768: 2 });

// A veil over the whole film and a deeper scrim behind the centred head. The header's scrim is on the
// bar itself (.bar-scrim, Nav.tsx), so it stays under the logo and the links while the film scrolls.
const scrims = (
  <>
    <div className="absolute inset-0 bg-ink/30" />
    <div className="absolute inset-x-0 bottom-0 h-[70%] bg-[linear-gradient(to_top,rgba(17,26,34,0.85)_0%,rgba(17,26,34,0.45)_50%,transparent_100%)]" />
  </>
);

/**
 * The home hero: the film full screen, the centred headline low in the frame with its italic turn,
 * then the support line. Nothing else sits on the film, which has no pause control (the owner's call,
 * 21 October). Under reduced motion or Save-Data the poster stands alone. The film plays (and loads)
 * under the first-visit intro and starts again from its first frame once, as the paper starts to fade
 * (or as the intro is cut short), so the paper fades into its opening.
 */
export function Hero() {
  const film = useFilm({ videoId: hero.videoId, threshold: 0.1 });
  const { videoRef } = film;
  useEffect(() => {
    const restart = () => {
      window.removeEventListener(INTRO_REVEAL_EVENT, restart);
      window.removeEventListener(INTRO_END_EVENT, restart);
      const el = videoRef.current;
      if (el && el.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) el.currentTime = 0;
    };
    window.addEventListener(INTRO_REVEAL_EVENT, restart);
    window.addEventListener(INTRO_END_EVENT, restart);
    return () => {
      window.removeEventListener(INTRO_REVEAL_EVENT, restart);
      window.removeEventListener(INTRO_END_EVENT, restart);
    };
  }, [videoRef]);
  return (
    <section aria-labelledby="hero-heading" data-band="hero" data-tone="film" className="on-dark on-film relative isolate flex min-h-[100svh] flex-col justify-end text-white md:h-[45rem] md:min-h-0">
      <FilmLayer film={film} videoId={hero.videoId} posterId={hero.posterId} tall={hero.tall} priority fadeIn overlays={scrims} />
      <div className="page-x mx-auto flex w-full max-w-grid flex-col items-center pb-20 pt-[calc(var(--nav-h)+9rem)] text-center md:pb-16">
        <h1 id="hero-heading" className={`max-w-none text-balance text-[2.0625rem] leading-[1.2] tracking-[-0.06em] md:text-[2.5rem] ${headHold.className}`} style={headHold.style}>
          <Headline text={hero.headline} emphasis={hero.emphasis} />
        </h1>
        <p className={`mt-5 max-w-[34rem] text-balance text-body text-white/90 md:max-w-[46rem] md:text-lead ${supportHold.className}`} style={supportHold.style}>
          {hero.support}
        </p>
      </div>
    </section>
  );
}
