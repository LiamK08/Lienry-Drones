import Link from "next/link";
import { factRow } from "@/content/home";
import { australiaStats, solarStats, type Stat } from "@/content/stats";
import { FactTrack } from "@/components/home/FactTrack";
import { FigureDrawing } from "@/components/home/FigureDrawings";
import { CITED_NOTE, pickStats } from "@/components/sections/StatBand";
import { Band, Container } from "@/components/ui/Band";
import { ArrowGlyph } from "@/components/ui/IconButton";
import { SectionHead } from "@/components/ui/SectionHead";
import s from "./FactRow.module.css";

type Card = (typeof factRow.cards)[number];

// Each poster's ground: its surface and, on the two dark ones, the role colours of the text on it.
const grounds: Record<Card["ground"], string> = {
  night: "on-dark bg-night text-white",
  tint: "bg-tint text-ink",
  accent: "on-dark on-accent bg-accent text-white",
  sky: "bg-sky text-ink",
  white: "bg-white text-ink",
};

/** A source as the card names it: no doi, and of a long title only who and when (the whole of it is the link's title). */
function shortSource(source: string) {
  const parts = source.split(", doi:")[0].split(", ");
  return parts.length > 4 ? `${parts[0]}, ${parts[parts.length - 1]}` : parts.join(", ");
}

/** One figure as a poster: its drawing on the top half, the figure, its label, and a foot with the source and the way on. */
function Poster({ stat, ground, link }: { stat: Stat; ground: Card["ground"]; link: Card["link"] }) {
  return (
    <div className={`${s.poster} ${grounds[ground]}`} data-ground={ground}>
      <div className={s.picture}>
        <FigureDrawing stat={stat} />
      </div>
      <div className={s.words}>
        <p className={`numeral ${s.figure}`}>{stat.value}</p>
        <p className="mt-2 max-w-none text-lead leading-[1.4]">{stat.label}</p>
        <div className="mt-auto flex items-end justify-between gap-4 pt-4">
          <div className="flex min-w-0 flex-col items-start text-small">
            <span className="flex items-center gap-2 leading-[1.4] text-current/80">
              <span aria-hidden="true" className="size-1.5 rounded-pill bg-dot" />
              {factRow.marker}
            </span>
            <a href={stat.sourceUrl} target="_blank" rel="noopener noreferrer" title={stat.source} className={`link ${s.source}`}>
              {shortSource(stat.source)}
              <span className="sr-only">, opens in a new tab</span>
            </a>
          </div>
          <Link href={link.href} className={s.go}>
            <span className="sr-only">{link.label}</span>
            <span aria-hidden="true" className={s.arrow}>
              <ArrowGlyph />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * The figures behind the design: the five cited statistics as a row of posters, each drawn exactly
 * (FigureDrawings) over its figure, its label and its source. The row runs edge to edge and drifts from 768
 * (FactTrack); on phones it is a swipe row with the pager, and under reduced motion or without a script a
 * wrapping grid on the rail. Nothing counts up: a drawing lights its panes once as its card arrives.
 */
export function FactRow() {
  const all = [...solarStats, ...australiaStats];
  return (
    <Band id="facts" tone="plaster" labelledBy="facts-heading">
      <Container>
        <SectionHead id="facts-heading" headline={factRow.headline} intro={factRow.intro} />
      </Container>
      <FactTrack
        label={factRow.headline}
        pause={factRow.pause}
        play={factRow.play}
        note={CITED_NOTE}
        cards={factRow.cards.map((c) => ({ id: c.stat, poster: <Poster stat={pickStats(all, [c.stat])[0]} ground={c.ground} link={c.link} /> }))}
      />
    </Band>
  );
}
