import type { Stat } from "@/content/stats";
import { FigureStreet } from "@/components/blocks/FigureStreets";
import { TextLink } from "@/components/ui/TextLink";

/**
 * Cited figures, each under the homes that draw it (the page hangs the drawings from 1024 on the horizon above
 * its band; below that each stands on its own rule). A figure: the drawing, the numeral, its label exactly, and
 * the source line with its index and a link to the primary source (new tab).
 */
export function StreetFigures({ items }: { items: readonly Stat[] }) {
  return (
    <ul className="contents">
      {items.map((stat, i) => (
        <li key={stat.id} className="relative">
          <div className="border-b border-accent/40 lg:absolute lg:inset-x-0 lg:bottom-[calc(100%+5.5rem)] lg:border-b-0"><FigureStreet stat={stat.id} /></div>
          <p className="mt-6 font-display text-[clamp(3.5rem,2.5rem+3vw,5rem)] leading-none tracking-[-0.04em] text-fg lg:mt-0">{stat.value}</p>
          <p className="mt-4 max-w-[19rem] text-lead leading-[1.45] text-fg">{stat.label}</p>
          <p className="mt-3 text-small text-fg-muted">
            <sup className="mr-2 text-label">{i + 1}</sup>
            {stat.source}.{"\u00a0"}
            <TextLink external href={stat.sourceUrl}>
              Source
            </TextLink>
          </p>
        </li>
      ))}
    </ul>
  );
}
