import Link from "next/link";
import type { ReactNode } from "react";
import { Dock, Drawing, H1 } from "@/components/drawings/kit";
import { Band, Container } from "@/components/ui/Band";
import { ArrowGlyph } from "@/components/ui/IconButton";
import * as t from "./tower";
import s from "./PartTiles.module.css";

export type PartTile = { id: "scan" | "dock" | "automation" | "surfaces"; title: string; text: string; href: string };

/** The building's top corner, half points and half drawn, the drone reading it from the side. */
function ScanArt() {
  return (
    <Drawing viewBox="60 -8 240 240" className={s.svg}>
      <path d={t.ROOF_TOP} fill="var(--color-white)" stroke="var(--d-line)" />
      <path d={t.LANTERN_N + t.LANTERN_E + t.LANTERN_TOP} fill="var(--d-glass)" stroke="var(--d-line)" />
      <path d={t.EAST} fill="var(--d-glass)" fillOpacity=".7" />
      <path d={t.NORTH} fill="var(--color-white)" fillOpacity=".55" />
      <use href="#dt-mull-e" stroke="var(--color-white)" />
      <use href="#dt-slab-e" fill="var(--color-white)" />
      <g stroke="var(--d-line)" strokeLinecap="round" strokeWidth="1.75">
        <use href="#dt-fine" />
        <use href="#dt-bright" />
      </g>
      <path d={t.RIDGE + t.CORNER} stroke="var(--d-line)" />
      <g className={s.fly}>
        <H1 x={136} y={150} scale={0.4} lance={false} facing="right" />
      </g>
    </Drawing>
  );
}

function DockArt() {
  return (
    <Drawing viewBox="0 0 240 240" className={s.svg}>
      <path d="M-90 200h420v300H-90z" fill="var(--color-tint)" />
      <path d="M-90 200h420M-90 212h420" stroke="var(--d-line)" />
      <path d="M112 128C112 96 176 104 174 74S146 70 142 66" stroke="var(--d-line)" strokeWidth="4" />
      <path d="M112 128C112 96 176 104 174 74S146 70 142 66" stroke="var(--color-white)" className={s.water} />
      <Dock x={112} y={200} scale={1.28} open />
      <g className={s.fly}>
        <H1 x={128} y={58} scale={0.42} lance={false} />
      </g>
    </Drawing>
  );
}

const dial = (day: number, r: number) => {
  const a = (day / 14) * 2 * Math.PI - Math.PI / 2;
  return [Math.round((136 + Math.cos(a) * r) * 10) / 10, Math.round((132 + Math.sin(a) * r) * 10) / 10] as const;
};
const tick = (day: number, from: number, to: number) => `M${dial(day, from).join(" ")}L${dial(day, to).join(" ")}`;

/** Two weeks as a dial: a re-scan every second day, and the hand on its way to the day a clean is due. */
function AutomationArt() {
  const due = dial(10, 88);
  const from = dial(8, 88);
  return (
    <Drawing viewBox="0 0 240 240" className={s.svg}>
      <circle cx="136" cy="132" r="114" fill="var(--color-white)" fillOpacity=".6" stroke="var(--d-line)" />
      <circle cx="136" cy="132" r="88" stroke="var(--d-soft)" />
      <path d={Array.from({ length: 14 }, (_, d) => tick(d, 103, 114)).join("") + Array.from({ length: 56 }, (_, d) => (d % 4 ? tick(d / 4, 109, 114) : "")).join("")} stroke="var(--d-line)" strokeWidth="1" />
      <path d={`M${from.join(" ")}A88 88 0 0 1 ${due.join(" ")}`} stroke="var(--color-accent)" strokeWidth="3.5" />
      {[0, 2, 4, 6, 8, 12].map((d) => {
        const [x, y] = dial(d, 88);
        return <circle key={d} cx={x} cy={y} r="6.5" fill={d <= 8 ? "var(--d-line)" : "var(--d-face)"} stroke="var(--d-line)" />;
      })}
      <circle cx={due[0]} cy={due[1]} r="21" fill="var(--color-accent)" stroke="var(--color-white)" strokeWidth="3" />
      <path d={`M${due[0]} ${due[1] - 12}c4.8 6 7.6 9.9 7.6 13.6a7.6 7.6 0 0 1-15.2 0c0-3.7 2.8-7.6 7.6-13.6Z`} fill="var(--color-white)" />
      <g className={s.hand}>
        <path d={`M136 132L${dial(8.6, 74).join(" ")}`} stroke="var(--d-line)" strokeWidth="3" />
      </g>
      <circle cx="136" cy="132" r="7" fill="var(--d-face)" stroke="var(--d-line)" strokeWidth="2" />
    </Drawing>
  );
}

/** Four of the five surfaces as samples laid one over the next, each with its own mark. */
function SurfacesArt() {
  const plate = "M0 0 88-46 176 0 88 46z";
  const row = (n: number, a: (k: number) => string) => Array.from({ length: n }, (_, k) => a((k + 1) / (n + 1))).join("");
  const across = (k: number) => `M${88 * k} ${-46 * k}l88 46`;
  const down = (k: number) => `M${88 * k} ${46 * k}l88-46`;
  const plates = [
    { y: 178, fill: "var(--d-shade)", lines: row(5, down) },
    { y: 140, fill: "var(--d-face)", lines: "" },
    { y: 102, fill: "var(--color-accent)", lines: row(5, down) + row(3, across), on: "var(--d-glass)" },
    { y: 64, fill: "var(--d-glass)", lines: row(1, across) + row(1, down), on: "var(--color-white)" },
  ];
  return (
    <Drawing viewBox="0 0 240 240" className={s.svg}>
      {plates.map((p, i) => (
        <g key={p.y} transform={`translate(56 ${p.y})`}>
          <g className={s.plate} style={{ transitionDelay: `${(3 - i) * 30}ms` }} data-n={i}>
            <path d={`M0 0v7l88 46 88-46V0`} fill="var(--d-face)" stroke="var(--d-line)" />
            <path d={plate} fill={p.fill} stroke="none" />
            <path d={p.lines} stroke={p.on ?? "var(--d-soft)"} strokeWidth="1.25" />
            <path d={plate} stroke="var(--d-line)" />
          </g>
        </g>
      ))}
    </Drawing>
  );
}

const art: Record<PartTile["id"], ReactNode> = { scan: <ScanArt />, dock: <DockArt />, automation: <AutomationArt />, surfaces: <SurfacesArt /> };

/** The rest of the system, one tall tile a part, each a way into /platform. */
export function PartTiles({ id, headline, items }: { id: string; headline: string; items: readonly PartTile[] }) {
  return (
    <Band id={id} tone="plaster" pad="feature" labelledBy={`${id}-heading`}>
      <Container>
        <h2 id={`${id}-heading`} className="mx-auto max-w-[36rem] text-balance text-center text-h2">
          {headline}
        </h2>
        <ul className={`${s.grid} mt-10 lg:mt-14`}>
          {items.map((p) => (
            <li key={p.id} className="min-w-0">
              <Link href={p.href} data-part={p.id} className={`group/card link-card ${s.tile}`}>
                <span aria-hidden="true" className={s.wash} />
                <span aria-hidden="true" className={s.art}>
                  {art[p.id]}
                </span>
                <div className={s.copy}>
                  <div className="flex items-center gap-2 sm:justify-between">
                    <h3 className="font-display text-row">{p.title}</h3>
                    <span aria-hidden="true" className={s.go}>
                      <ArrowGlyph />
                    </span>
                  </div>
                  <p className="mt-1.5 text-pretty text-small text-ink-hover">{p.text}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </Band>
  );
}
