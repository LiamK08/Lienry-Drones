"use client";

import { useEffect } from "react";
import { hero } from "@/content/home";
import { INTRO_END_EVENT, INTRO_REVEAL_EVENT } from "@/lib/intro";
import { getImage } from "@/lib/media";
import { FilmLayer, useFilm } from "@/components/ui/FilmMedia";
import { Headline } from "@/components/ui/SectionHead";
import { holdLines } from "@/components/blocks/holdLines";
import styles from "./Hero.module.css";

// The headline and the support line hold their line counts on phones, measured in the web fonts and in the
// fallbacks a phone shows first (holdLines), so the font arriving never moves the bottom-anchored copy.
const headHold = holdLines({ 468: 3, 768: 2 });
const supportHold = holdLines({ 370: 4, 520: 3, 768: 2 });

// The landscape film on a phone: this crop keeps the whole drone in the picture. The portrait cut, once the
// index has it, is composed for the screen and stands centred.
const phonePosition = getImage(hero.tall.posterId) ? "50% 50%" : "38% 50%";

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
    <section
      aria-labelledby="hero-heading"
      data-band="hero"
      data-tone="film"
      className={`on-dark on-film relative isolate flex flex-col justify-end overflow-clip bg-night text-white ${styles.hero}`}
    >
      <div className={styles.frame}>
        <div data-hero-exit="film" className={styles.film}>
          <FilmLayer
            film={film}
            videoId={hero.videoId}
            posterId={hero.posterId}
            tall={hero.tall}
            position="40% 40%"
            positionMd="36% 20%"
            positionSm={phonePosition}
            priority
            fadeIn
          />
        </div>
        <div className={styles.veil} />
      </div>
      <div data-hero-exit="copy" className={`page-x relative mx-auto flex w-full max-w-grid flex-col items-center pb-10 text-center md:pb-18 ${styles.copy}`}>
        <h1 id="hero-heading" className={`max-w-none text-balance text-hero ${styles.head} ${headHold.className}`} style={headHold.style}>
          <Headline text={hero.headline} emphasis={hero.emphasis} />
        </h1>
        <p
          className={`mt-4 max-w-[34rem] text-balance text-body text-white/90 md:mt-5 md:max-w-[46rem] md:text-lead xl:max-w-none ${supportHold.className}`}
          style={supportHold.style}
        >
          {hero.support}
        </p>
      </div>
    </section>
  );
}
