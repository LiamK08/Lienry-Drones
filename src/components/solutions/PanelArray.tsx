import { solarPage } from "@/content/solar";
import { solarStats } from "@/content/stats";
import { FiguresBlock } from "@/components/blocks/SafetyBlock";
import { CITED_NOTE, pickStats } from "@/components/sections/StatBand";

/** /solar's own section: what the cited studies say dust costs, seen on a hundred panels. */
export function PanelArray() {
  const { stats } = solarPage;
  return <FiguresBlock id="soiling" headline={stats.headline} aside={stats.intro} items={pickStats(solarStats, ["unsw-soiling", "iea-soiling", "joule-soiling"])} note={CITED_NOTE} />;
}
