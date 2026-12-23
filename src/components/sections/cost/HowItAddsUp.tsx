import type { Action } from "@/lib/types";
import { RowLife } from "@/components/blocks/RowLife";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Towers, type Tower } from "./Towers";
import { YEARS, skyline } from "./skyline";
import s from "./HowItAddsUp.module.css";

type CardId = "now" | "rise" | "out";
export type SumCopy = {
  headline: string;
  link: Action;
  cards: readonly { id: CardId; title: string; body: string }[];
  example: { tag: string; title: string; note: string; steps: readonly { figure: string; text: string }[] };
};

const level = Array.from({ length: YEARS }, () => 0.6);
const rising = skyline(10).map((h, _, all) => h / all[YEARS - 1]);

/** The chart, lit three ways: year one alone; what stands over year one's height; and what stands outside it. */
const lit: Record<CardId, { ground: "light" | "accent" | "night"; tone: string; towers: Tower[] }> = {
  now: { ground: "light", tone: "bg-sky text-fg", towers: level.map((h, i) => ({ h, solid: i === 0 })) },
  rise: { ground: "accent", tone: "on-dark bg-accent text-white", towers: rising.map((h, i) => ({ h, base: rising[0], tone: i ? "white" : undefined })) },
  out: {
    ground: "night",
    tone: "on-dark bg-night text-white",
    towers: [...level.map((h) => ({ h, tone: "deep" as const })), { h: 0.96, solid: false, dashed: true }],
  },
};

const FIVE = [1, 1.1, 1.21, 1.331, 1.4641].map((n) => n / 1.4641);

/**
 * /calculator, under the tool: the same chart three times, each lit to show one part of the sum, then the sum
 * itself in four steps on made-up round numbers (written without a currency sign: only the calculator holds money).
 */
export function HowItAddsUp({ copy }: { copy: SumCopy }) {
  const { example } = copy;
  return (
    <Band id="sum" tone="plaster" labelledBy="sum-heading">
      <Container>
        <div className="flex flex-col items-start gap-x-8 gap-y-2 md:flex-row md:items-end md:justify-between">
          <h2 id="sum-heading" className="text-h2">
            {copy.headline}
          </h2>
          <Button href={copy.link.href} variant="tertiary" arrow>
            {copy.link.label}
          </Button>
        </div>

        <ul className={s.cards}>
          {copy.cards.map((c) => (
            <li key={c.id} className={`${s.card} ${lit[c.id].tone}`}>
              {c.id === "out" ? <span aria-hidden="true" className="ground-deep absolute inset-0" /> : null}
              <h3 className="relative text-[length:var(--text-card)] leading-[1.16] tracking-[-0.02em]">{c.title}</h3>
              <p className={`relative mt-3 text-body ${c.id === "now" ? "text-fg-muted" : "text-white/85"}`}>{c.body}</p>
              <RowLife className={s.picture}>
                <Towers towers={lit[c.id].towers} size="small" ground={lit[c.id].ground} />
              </RowLife>
            </li>
          ))}
        </ul>

        <div className={s.example}>
          <div className={s.intro}>
            <span className="inline-block rounded-hard border border-line px-1.5 py-[0.1875rem] text-[0.75rem] leading-none text-muted">{example.tag}</span>
            <h3 className="mt-4 text-[length:var(--text-card)] leading-[1.16] tracking-[-0.02em]">{example.title}</h3>
            <p className="mt-3 text-small text-fg-muted">{example.note}</p>
          </div>
          <ol className={s.steps}>
            {example.steps.map((step, n) => (
              <li key={step.figure} className={s.step}>
                <Towers towers={FIVE.map((h, i) => ({ h, solid: n === 3 || i === n }))} size="mini" ground="light" />
                <p className="mt-5 font-display text-h3 tabular-nums">{step.figure}</p>
                <p className="mt-2 text-small text-fg-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </Band>
  );
}
