import type { Action } from "@/lib/types";
import { RowLife } from "@/components/blocks/RowLife";
import { SafetyScene, type SafetySceneName } from "@/components/blocks/SafetyScenes";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Headline } from "@/components/ui/SectionHead";
import styles from "./SafetyBlock.module.css";

/** Each drawing's box, and its numbered marks (percentages across and down it), in the order of the facts. */
const RATIO = "720 / 460";
const MARKS: Record<SafetySceneName, readonly (readonly [number, number])[]> = {
  glass: [[90.5, 34], [49, 40], [12, 36]],
  house: [[91.5, 57], [27.5, 15], [13.5, 57]],
};

export type SafetyBlockProps = {
  headline: string;
  /** The trailing phrase of `headline`, its payoff, set in the italic in the night's accent (the pale glass blue). */
  emphasis?: string;
  /** The one line under the head. */
  aside: string;
  action: Action;
  /** The panel's one large line drawing: the drone up close at the glass, or the house nobody climbs. */
  scene: SafetySceneName;
  /** What the drawing shows, in words. */
  alt: string;
  /** What is designed in, in the order of the drawing's numbered marks; one without a mark comes last. */
  facts: readonly { title: string; text: string }[];
  /** "attached" when the band above is white and already ends on its own pad. Default "section". */
  pad?: "section" | "attached";
};

/**
 * Safety as a night panel: the head and its pill beside one large line drawing (above it on a phone), and under
 * both the facts in a ruled row, numbered as the drawing marks them. What is designed in, and "We do not claim any
 * approvals", stand in for badges: Lienry claims no certifications.
 */
export function SafetyBlock({ headline, emphasis, aside, action, scene, alt, facts, pad = "section" }: SafetyBlockProps) {
  const marks = MARKS[scene];
  return (
    <Band id="safety" tone="plaster" pad={pad} labelledBy="safety-heading">
      <Container>
        <RowLife className={`on-dark ${styles.panel}`}>
          <div aria-hidden="true" className={styles.light} />
          <div className={styles.head}>
            <h2 id="safety-heading" className="em-accent text-h2 text-balance text-white">
              <Headline text={headline} emphasis={emphasis} />
            </h2>
            <p className="mt-4 text-lead text-fg-muted">{aside}</p>
            <Button href={action.href} arrow className="mt-8">
              {action.label}
            </Button>
          </div>
          <div className={styles.scene} style={{ aspectRatio: RATIO }}>
            <div role="img" aria-label={alt} className="absolute inset-0">
              <SafetyScene name={scene} />
            </div>
            {marks.map(([x, y], i) => (
              <span key={i} aria-hidden="true" className={styles.mark} style={{ left: `${x}%`, top: `${y}%` }}>
                {i + 1}
              </span>
            ))}
          </div>
          <ol className={styles.facts}>
            {facts.map((f, i) => (
              <li key={f.title} className={styles.fact}>
                <span aria-hidden="true" className={styles.num} data-mark={i < marks.length ? "" : undefined}>
                  {i < marks.length ? i + 1 : null}
                </span>
                <p className="font-display text-row text-white">{f.title}</p>
                <p className="mt-1.5 text-small text-fg-muted">{f.text}</p>
              </li>
            ))}
          </ol>
        </RowLife>
      </Container>
    </Band>
  );
}
