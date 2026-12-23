import Link from "next/link";
import type { ReactNode } from "react";
import { systems } from "@/content/home";
import { australiaStats, solarStats } from "@/content/stats";
import { Band, Container } from "@/components/ui/Band";
import { Button, ButtonFace } from "@/components/ui/Button";
import { PaneField } from "@/components/ui/PaneField";
import { SectionHead } from "@/components/ui/SectionHead";
import { RowLife } from "@/components/blocks/RowLife";
import { CITED_NOTE } from "@/components/sections/StatBand";
import { FieldDrawing, HouseDrawing, TowerDrawing } from "@/components/home/SettingDrawings";
import s from "./SystemCards.module.css";

const stats = [...solarStats, ...australiaStats];

const looks: Record<string, { ground: string; surface: string; soft: string; rule: string; pill: "secondary" | "glass"; art: ReactNode }> = {
  commercial: { ground: "ground-deep", surface: "on-dark text-white", soft: "text-white/85", rule: "border-white/20", pill: "secondary", art: <TowerDrawing /> },
  homes: { ground: "bg-accent", surface: "on-dark on-accent text-white", soft: "text-white/85", rule: "border-white/30", pill: "glass", art: <HouseDrawing /> },
  solar: { ground: "bg-white", surface: "text-ink", soft: "text-muted", rule: "border-line", pill: "secondary", art: <FieldDrawing /> },
};

export function SystemCards() {
  return (
    <Band id="systems" tone="mist" labelledBy="systems-heading" className="isolate overflow-hidden">
      <PaneField tone="light" at={[50, 60]} className="inset-0" />
      <Container className="relative">
        <SectionHead
          id="systems-heading"
          layout="center"
          headline={systems.headline}
          intro={systems.intro}
          action={
            <Button href={systems.action.href} arrow>
              {systems.action.label}
            </Button>
          }
        />
        <ul className={`${s.row} mt-(--head-gap)`}>
          {systems.cards.map((c) => {
            const look = looks[c.id];
            const figures =
              "cited" in c && c.cited
                ? c.cited.map((x) => {
                    const st = stats.find((y) => y.id === x.id)!;
                    return { value: st.value, unit: "", label: x.label, source: { href: st.sourceUrl, title: st.source, label: x.source } };
                  })
                : (c.figures ?? []).map((f) => ({ value: f.value, unit: "unit" in f ? (f.unit ?? "") : "", label: f.label, source: null }));
            return (
              <li key={c.id} className={`group/card ${s.item}`}>
                <RowLife className={`${s.card} ${look.surface}`}>
                  <div aria-hidden="true" className={`${s.ground} ${look.ground}`} />
                  <div aria-hidden="true" className={s.art}>
                    {look.art}
                  </div>
                  <div className={s.words}>
                    <h3 className="text-h3">{c.name}</h3>
                    <p className={`mt-2.5 text-lead leading-[1.5] ${look.soft}`}>{c.statement}</p>
                    <dl className={`mt-6 grid border-t pt-5 ${"cited" in c ? "grid-cols-2 gap-5" : "grid-cols-3 gap-3"} ${look.rule}`}>
                      {figures.map((f) => (
                        <div key={f.label} className="flex flex-col">
                          <dt className={`order-2 mt-1 text-small leading-[1.35] ${look.soft}`}>
                            {f.label}
                            {f.source ? (
                              <a href={f.source.href} target="_blank" rel="noopener noreferrer" title={f.source.title} className="link relative z-10 mt-0.5 flex min-h-6 items-center whitespace-nowrap">
                                {f.source.label}
                                <span className="sr-only">, opens in a new tab</span>
                              </a>
                            ) : null}
                          </dt>
                          <dd className={`${s.figure} numeral order-1 whitespace-nowrap font-display font-normal leading-none tracking-[-0.04em]`}>
                            {f.value}
                            {f.unit ? <span className="ml-1 text-[0.5em] tracking-[-0.02em]">{f.unit}</span> : null}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <Link href={c.link.href} className="group/card mt-6 inline-flex focus-visible:outline-none after:absolute after:inset-0">
                      <ButtonFace arrow variant={look.pill}>
                        {c.link.label}
                      </ButtonFace>
                    </Link>
                  </div>
                </RowLife>
              </li>
            );
          })}
        </ul>
        <div className={s.notes}>
          <p className="text-small text-muted">{systems.designNote}</p>
          <p className="text-small text-muted">{CITED_NOTE}</p>
        </div>
      </Container>
    </Band>
  );
}
