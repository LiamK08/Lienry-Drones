import type { CSSProperties, ReactNode } from "react";
import { Band, Container } from "@/components/ui/Band";
import { TextLink } from "@/components/ui/TextLink";
import { RowLife } from "@/components/blocks/RowLife";
import { BuildingDrawing, DockDrawing, RunDrone, SystemDrawing } from "./ExpectDrawings";
import s from "./ExpectCards.module.css";

type Card = { title: string; line: string; link: { label: string; href: string } };

type ExpectCardsProps = {
  id: string;
  headline: string;
  building: Card;
  system: Card;
  next: { title: string; steps: readonly { n: string; text: string }[] };
};

/** One card under its stretch of the run line. It arrives by itself, so on a phone each fills as it comes. */
function RunCard({ n, tone, drawing, title, children }: { n: number; tone: "sky" | "accent" | "night"; drawing: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className={s.item} style={{ "--n": n } as CSSProperties}>
      <RowLife className={s.life}>
        <span aria-hidden="true" className={s.run} />
        <div data-tone={tone} className={`${s.card} ${{ sky: "", accent: "on-dark on-accent", night: "on-dark" }[tone]}`}>
          <div className={s.scene}>{drawing}</div>
          <div className={s.copy}>
            <h3 className={`text-[length:var(--text-card)] leading-[1.16] tracking-[-0.02em] text-balance lg:text-h3 ${tone === "sky" ? "text-ink" : "text-white"}`}>{title}</h3>
            {children}
          </div>
        </div>
      </RowLife>
    </li>
  );
}

/**
 * What to expect (/register-interest, under the first screen): three cards under one run line, whose three
 * stretches deepen (the accent at 35, 65 and 100%) as the cards' grounds do, from the sky to the accent to
 * night. As the row arrives the line fills once from left to right behind a small drone that comes to rest on its
 * end, and each drawing answers as the line reaches it: the panes wash, the water runs, the tick is drawn. On
 * a phone each card carries its own stretch. The drawings are the kit's, decoration (the lines say the same),
 * and show no screen. Without script, and under reduced motion, everything stands finished.
 */
export function ExpectCards({ id, headline, building, system, next }: ExpectCardsProps) {
  const line = "mt-3 text-lead leading-[1.5]";
  return (
    <Band id={id} tone="paper" labelledBy={`${id}-heading`}>
      <Container>
        <h2 id={`${id}-heading`} className="mx-auto max-w-[44rem] text-center text-h2 text-balance">
          {headline}
        </h2>
        <div className={s.row}>
          <RowLife className={s.flight}>
            <RunDrone />
          </RowLife>
          <ul className={s.cards}>
            <RunCard n={0} tone="sky" title={building.title} drawing={<BuildingDrawing />}>
              <p className={`${line} text-fg-muted`}>{building.line}</p>
              <p className={s.link}>
                <TextLink href={building.link.href}>{building.link.label}</TextLink>
              </p>
            </RunCard>
            <RunCard n={1} tone="accent" title={system.title} drawing={<SystemDrawing />}>
              <p className={`${line} text-white/90`}>{system.line}</p>
              <p className={s.link}>
                <TextLink href={system.link.href}>{system.link.label}</TextLink>
              </p>
            </RunCard>
            <RunCard n={2} tone="night" title={next.title} drawing={<DockDrawing />}>
              <ol className={s.steps}>
                {next.steps.map((step) => (
                  <li key={step.n}>
                    <span aria-hidden="true" className={s.n}>
                      {step.n}
                    </span>
                    {step.text}
                  </li>
                ))}
              </ol>
            </RunCard>
          </ul>
        </div>
      </Container>
    </Band>
  );
}
