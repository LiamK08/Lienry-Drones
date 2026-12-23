import { Drawing, H1, H1_AT } from "@/components/drawings/kit";
import { CITED_NOTE, pickStats } from "@/components/sections/StatBand";
import { PanelArrayScene } from "@/components/solutions/PanelArrayScene";
import { PanelArrayStage } from "@/components/solutions/PanelArrayStage";
import { cover, PHONE, WIDE } from "@/components/solutions/panelField";
import { Band, Container } from "@/components/ui/Band";
import { Headline } from "@/components/ui/SectionHead";
import { solarPage } from "@/content/solar";
import { solarStats } from "@/content/stats";
import s from "./PanelArray.module.css";

/** The ends of a stat's range as it is printed ("8–9%"), so the drawing can only show what the figure says. */
const ends = (value: string) => value.match(/\d+/g)!.map(Number) as [number, number];

/**
 * /solar's own section: what the cited studies say dust takes, seen on a hundred solar panels at dusk. Each
 * share of output lost settles on exactly that many of the hundred; the revenue figure is a range, lit along the
 * horizon. The server sends it finished, with the first figure's dust on the panels, every figure, its label and
 * its source; the script adds the dust's arrival, the choice, and the drone that washes it off (PanelArrayStage).
 */
export function PanelArray() {
  const { stats: words } = solarPage;
  const stats = pickStats(solarStats, ["unsw-soiling", "iea-soiling", "joule-soiling"]);
  const covers = stats.map((stat) => (stat.value.endsWith("%") ? cover(...ends(stat.value)) : null));
  const [low, high] = ends(stats[2].value);
  const { width, height } = H1_AT;
  return (
    <Band id="soiling" tone="night" pad="none" labelledBy="soiling-heading" className={s.band}>
      <Container className={s.head}>
        <h2 id="soiling-heading" className={`em-accent text-display ${s.title}`}>
          <Headline text={words.headline} emphasis={words.emphasis} breakBefore />
        </h2>
        <p className={`text-body ${s.intro}`}>{words.intro}</p>
      </Container>
      <PanelArrayStage
        words={words}
        stats={stats.map(({ id, value, label, source, sourceUrl }) => ({ id, value, label, source, sourceUrl }))}
        covers={covers}
        range={{ low, high }}
        note={CITED_NOTE}
        scenes={
          <>
            <PanelArrayScene id="array" field={WIDE} cover={covers[0]!} className={s.wide} />
            <PanelArrayScene id="array-sm" field={PHONE} cover={covers[0]!} className={s.phone} />
          </>
        }
        drone={
          <Drawing ground="night" viewBox={`${-width / 2 - 8} -56 ${width + 16} ${height + 24}`}>
            <H1 />
          </Drawing>
        }
      />
    </Band>
  );
}
