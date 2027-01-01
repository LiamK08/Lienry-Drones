import type { CSSProperties, ReactNode } from "react";
import { demoPage } from "@/content/demo";
import { RowLife } from "@/components/blocks/RowLife";
import { BlockDrawing, PackedDrawing, RunDrone, SystemDrawing } from "@/components/forms/ExpectDrawings";
import { Band, Container } from "@/components/ui/Band";
import { Headline } from "@/components/ui/SectionHead";
import run from "@/components/forms/ExpectCards.module.css";
import s from "./Demo.module.css";

const TONES = ["sky", "accent", "night"] as const;

function Minute({ n, title, drawing, children }: { n: 0 | 1 | 2; title: string; drawing: ReactNode; children: ReactNode }) {
  const tone = TONES[n];
  const marks = demoPage.minutes.marks;
  return (
    <li className={run.item} style={{ "--n": n } as CSSProperties}>
      <RowLife className={run.life}>
        <span aria-hidden="true" className={run.run} />
        {/* When this part starts, and on the last card when the call ends too. */}
        <p className={s.mark}>
          <span>{marks[n]}</span>
          {n === 2 ? <span>{marks[3]}</span> : null}
        </p>
        <div data-tone={tone} className={`${run.card} ${{ sky: "", accent: "on-dark on-accent", night: "on-dark" }[tone]}`}>
          <div className={run.scene}>{drawing}</div>
          <div className={run.copy}>
            <h3 className={`text-[length:var(--text-card)] leading-[1.16] tracking-[-0.02em] text-balance lg:text-h3 ${tone === "sky" ? "text-ink" : "text-white"}`}>{title}</h3>
            {children}
          </div>
        </div>
      </RowLife>
    </li>
  );
}

/** What the call covers: three cards under one line of twenty minutes, which fills once behind a small drone. */
export function DemoMinutes() {
  const m = demoPage.minutes;
  const line = "mt-3 text-lead leading-[1.5]";
  return (
    <Band id="minutes" tone="paper" labelledBy="minutes-heading">
      <Container>
        <h2 id="minutes-heading" className="em-accent mx-auto max-w-[44rem] text-center text-h2 text-balance">
          <Headline text={m.headline} emphasis={m.emphasis} />
        </h2>
        <div className={run.row}>
          <RowLife className={run.flight}>
            <RunDrone />
          </RowLife>
          <ul className={run.cards}>
            <Minute n={0} title={m.property.title} drawing={<BlockDrawing />}>
              <p className={`${line} text-fg-muted`}>{m.property.line}</p>
            </Minute>
            <Minute n={1} title={m.clean.title} drawing={<SystemDrawing />}>
              <p className={`${line} text-white/90`}>{m.clean.line}</p>
            </Minute>
            <Minute n={2} title={m.next.title} drawing={<PackedDrawing />}>
              <ol className={run.steps}>
                {m.next.steps.map((step, i) => (
                  <li key={step}>
                    <span aria-hidden="true" className={run.n}>
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </Minute>
          </ul>
        </div>
      </Container>
    </Band>
  );
}
