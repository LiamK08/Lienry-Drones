import Link from "next/link";
import type { Action } from "@/lib/types";
import { RowLife } from "@/components/blocks/RowLife";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Headline } from "@/components/ui/SectionHead";
import { keepWhole } from "@/components/ui/keepWhole";
import { RoundScene } from "./RoundScenes";
import styles from "./RoundPanel.module.css";

type Fact = { title: string; text: string };

type RoundPanelProps = {
  id: string;
  headline: string;
  /** The heading's trailing phrase, in the italic, if it has one. */
  emphasis?: string;
  /** Beside the heading: who replies. */
  line: string;
  /** The first fact's tag: the plan's own stage tag ("Now"). */
  tag: string;
  facts: readonly Fact[];
  action: Action;
  /** The media line, under the hairline: its `link` label, where it falls in the words, goes to the form. */
  media: { text: string; link: Action };
};

/**
 * The pre-seed round (/company), as a light section: the heading beside who replies and the investor action, then
 * the round's three facts, large, under one long line drawing: the system washing a building (what the round
 * funds), the drone on its own, close (who we want to hear from), and the same building as a plan of the flight
 * (what we share). The three stand on one ground line that runs the rail; on a phone each drawing stands over its
 * own fact, the drone's without the sky a building needs. The media line sits under a hairline. No investor names, logos, amounts or certifications.
 */
export function RoundPanel({ id, headline, emphasis, line, tag, facts, action, media }: RoundPanelProps) {
  const [before, after = ""] = media.text.split(media.link.label);
  return (
    <Band id={id} tone="plaster" labelledBy={`${id}-heading`} className="ground-wash overflow-hidden">
      <Container>
        <div className="grid gap-8 lg:grid-12 lg:items-end lg:gap-y-0">
          <h2 id={`${id}-heading`} className="em-accent max-w-[40rem] text-display text-balance lg:col-span-7">
            {emphasis ? <Headline text={headline} emphasis={emphasis} /> : keepWhole(headline)}
          </h2>
          <div className="flex flex-col items-start gap-6 lg:col-span-4 lg:col-start-9 lg:pb-2">
            <p className="max-w-[24rem] text-lead leading-[1.5] text-pretty text-ink">{line}</p>
            <Button href={action.href} arrow>
              {action.label}
            </Button>
          </div>
        </div>
        <RowLife className={`${styles.row} mt-14 lg:mt-20`}>
          <ul className="grid gap-y-14 md:grid-cols-3 md:gap-y-0">
            {facts.map((f, i) => (
              <li key={f.title} className="flex flex-col">
                <div className={`${styles.scene} ${i === 1 ? styles.low : ""}`}><RoundScene n={i} /></div>
                <div className={`mt-7 md:mt-8 ${i ? "md:pl-6" : ""} max-lg:md:pr-4`}>
                  <h3 className="text-h3 text-balance">
                    {keepWhole(f.title)}
                    {i === 0 ? <span className="ml-3 inline-block translate-y-[-0.3em] rounded-hard bg-accent px-2 py-1 align-baseline font-sans text-small font-medium leading-none tracking-normal text-white">{tag}</span> : null}
                  </h3>
                  <p className="mt-3 max-w-[22rem] text-lead leading-[1.5] text-pretty text-fg-muted">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </RowLife>
        <div className="mt-14 border-t border-accent/25 pt-6 lg:mt-20">
          <p className="max-w-none text-body leading-[1.5] text-pretty text-fg-muted">
            {before}
            <Link href={media.link.href} className="link-copy">
              {media.link.label}
            </Link>
            {after}
          </p>
        </div>
      </Container>
    </Band>
  );
}
