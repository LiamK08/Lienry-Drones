import Image from "next/image";
import type { Action, ImageRef } from "@/lib/types";
import { HubHose, PartGlyph } from "@/components/blocks/PartsHubArt";
import { PartsHubStage } from "@/components/blocks/PartsHubStage";
import { TrailerScene } from "@/components/drawings/TrailerScene";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { PaneField } from "@/components/ui/PaneField";
import { Picture } from "@/components/ui/Picture";
import { Headline } from "@/components/ui/SectionHead";
import styles from "./PartsHub.module.css";

export type Part = { id: string; tab: string; title: string; body: string; link: Action; image?: ImageRef; /** In place of the render: the trailer's own drawing, for no render shows it. */ scene?: { alt: string } };

export type PartsHubProps = {
  id: string;
  headline: string;
  /** The trailing phrase of `headline`, in the night's pale glass blue italic. */
  emphasis?: string;
  /** The round button's two names. */
  pause: string;
  play: string;
  items: readonly Part[];
};

/** One part in the card: its render, its title, two or three lines and its link. */
function Panel({ part }: { part: Part }) {
  return (
    <div className={styles.part}>
      {part.scene ? (
        <div className={`${styles.picture} ${styles.drawn}`}>
          <TrailerScene {...part.scene} />
        </div>
      ) : part.image ? (
        <Picture
          id={part.image.id}
          alt={part.image.alt}
          position={part.image.position}
          positionSm={part.image.positionSm}
          aspect="4/3"
          aspectSm="16/9"
          rounded="none"
          className={styles.picture}
          sizes="(min-width: 1248px) 470px, (min-width: 1024px) 38vw, (min-width: 768px) 50vw, calc(100vw - 3.5rem)"
        />
      ) : null}
      <div className={styles.words}>
        <h3 className="text-(length:--text-card) leading-(--text-card--line-height) tracking-(--text-card--letter-spacing)">{part.title}</h3>
        <p className="mt-3 max-w-none text-body leading-[1.55] text-fg-muted">{part.body}</p>
        <Button href={part.link.href} variant="secondary" arrow className={styles.link}>
          {part.link.label}
        </Button>
      </div>
    </div>
  );
}

/**
 * The parts of the platform as one thing, on night: six white tiles on a hose that runs round the Lienry
 * badge, and beside them the chosen part, its render, a few lines and its link. A droplet runs in the hose
 * from tile to tile; where it lands, the tile lights and the card changes. The tiles are a tablist
 * (PartsHubStage), each panel's id is its part id, and a link such as /platform#hose chooses that part.
 */
export function PartsHub({ id, headline, emphasis, pause, play, items }: PartsHubProps) {
  return (
    <Band id={id} tone="night" labelledBy={`${id}-heading`} className="isolate overflow-hidden">
      <div aria-hidden="true" className={styles.light} />
      <PaneField tone="night" at={[20, 48]} drift={[50, 20]} className="inset-x-0 top-0 bottom-[6%]" />
      <Container className="relative">
        <h2 id={`${id}-heading`} className="em-accent scroll-mt-10 text-center text-display lg:scroll-mt-12">
          <Headline text={headline} emphasis={emphasis} />
        </h2>
        <PartsHubStage
          id={id}
          label={headline}
          pause={pause}
          play={play}
          hose={<HubHose />}
          badge={<Image src="/brand/lienry-badge.svg" alt="" width={132} height={132} unoptimized className={styles.badge} />}
          parts={items.map((p) => ({
            id: p.id,
            tab: p.tab,
            glyph: <PartGlyph id={p.id} />,
            panel: <Panel part={p} />,
          }))}
        />
      </Container>
    </Band>
  );
}
