import Link from "next/link";
import type { ReactNode } from "react";
import type { Action } from "@/lib/types";
import { RowLife } from "@/components/blocks/RowLife";
import { Dock, Drawing, Facade, H1, H1_AT, hoseAt, hosePath, type Pane } from "@/components/drawings/kit";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Headline } from "@/components/ui/SectionHead";
import { keepWhole } from "@/components/ui/keepWhole";
import styles from "./RoundPanel.module.css";

type Fact = { title: string; text: string };

type RoundPanelProps = {
  id: string;
  headline: string;
  /** The heading's trailing phrase, in the italic, if it has one. */
  emphasis?: string;
  /** Beside the heading: who replies. */
  line: string;
  /** The first fact's tag: the plan's own stage tag ("Now"). */
  tag: string;
  facts: readonly Fact[];
  action: Action;
  /** The media line, under the hairline: its `link` label, where it falls in the words, goes to the form. */
  media: { text: string; link: Action };
};

/** Every drawing stands on one ground line, at the same height in the same box, so the three read as one. */
const W = 400;
const GROUND = 292;

/**
 * The pre-seed round (/company), as a light section: the heading beside who replies and the investor action, then
 * the round's three facts, large, under one long line drawing: the system washing a building (what the round
 * funds), the drone on its own, close (who we want to hear from), and the same building as a plan of the flight
 * (what we share). The three stand on one ground line that runs the rail; on a phone each drawing stands over its
 * own fact, the drone's without the sky a building needs. The media line sits under a hairline. No investor names, logos, amounts or certifications.
 */
export function RoundPanel({ id, headline, emphasis, line, tag, facts, action, media }: RoundPanelProps) {
  const scenes = [<Washing key="w" />, <Portrait key="p" />, <Plan key="l" />];
  const [before, after = ""] = media.text.split(media.link.label);
  return (
    <Band id={id} tone="plaster" labelledBy={`${id}-heading`} className="ground-wash overflow-hidden">
      <Container>
        <div className="grid gap-8 lg:grid-12 lg:items-end lg:gap-y-0">
          <h2 id={`${id}-heading`} className="em-accent max-w-[40rem] text-display text-balance lg:col-span-7">
            {emphasis ? <Headline text={headline} emphasis={emphasis} /> : keepWhole(headline)}
          </h2>
          <div className="flex flex-col items-start gap-6 lg:col-span-4 lg:col-start-9 lg:pb-2">
            <p className="max-w-[24rem] text-lead leading-[1.5] text-pretty text-ink">{line}</p>
            <Button href={action.href} arrow>
              {action.label}
            </Button>
          </div>
        </div>
        <RowLife className={`${styles.row} mt-14 lg:mt-20`}>
          <ul className="grid gap-y-14 md:grid-cols-3 md:gap-y-0">
            {facts.map((f, i) => (
              <li key={f.title} className="flex flex-col">
                <div className={`${styles.scene} ${i === 1 ? styles.low : ""}`}>{scenes[i]}</div>
                <div className={`mt-7 md:mt-8 ${i ? "md:pl-6" : ""} max-lg:md:pr-4`}>
                  <h3 className="text-h3 text-balance">
                    {keepWhole(f.title)}
                    {i === 0 ? <span className="ml-3 inline-block translate-y-[-0.3em] rounded-hard bg-accent px-2 py-1 align-baseline font-sans text-small font-medium leading-none tracking-normal text-white">{tag}</span> : null}
                  </h3>
                  <p className="mt-3 max-w-[22rem] text-lead leading-[1.5] text-pretty text-fg-muted">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </RowLife>
        <div className="mt-14 border-t border-accent/25 pt-6 lg:mt-20">
          <p className="max-w-none text-body leading-[1.5] text-pretty text-fg-muted">
            {before}
            <Link href={media.link.href} className="link-copy">
              {media.link.label}
            </Link>
            {after}
          </p>
        </div>
      </Container>
    </Band>
  );
}

function Scene({ children }: { children: ReactNode }) {
  return (
    <Drawing viewBox={`0 0 ${W} 300`} className="block h-auto w-full overflow-visible">
      {children}
    </Drawing>
  );
}

/** The building both the first and the last drawing show: the same one, being washed and as a plan. */
const TOWER = { x: 222, y: 84, w: 150, h: GROUND - 84, cols: 6, rows: 9 } as const;

function Washing() {
  const drone = { x: 118, y: 150, scale: 0.62, facing: "right" } as const;
  const dock = { x: TOWER.x + 52, y: TOWER.y, scale: 0.56 };
  // Clean above the drone's reach, being washed at it, and dull below, with a little debris still to come.
  const pane = (r: number, c: number): Pane => (r < 4 || (r === 4 && c < 3) ? "glass" : (r === 7 && c > 1 && c < 4) ? "mark" : "dull");
  const hose = hosePath([dock.x - 30, dock.y - 14], hoseAt(drone), -26);
  return (
    <Scene>
      <Facade {...TOWER} pane={pane} floors className={styles.wash} />
      <Dock {...dock} open />
      <path d={hose} strokeWidth="5" stroke="var(--d-face)" />
      <path d={hose} strokeWidth="2.5" stroke="var(--d-line)" />
      <H1 {...drone} spray reach={34} />
    </Scene>
  );
}

function Portrait() {
  const scale = 1.18;
  const y = GROUND - H1_AT.feet * scale;
  // Its hose lies along the ground, back towards the building it came from.
  const [hx, hy] = hoseAt({ x: 208, y, scale });
  const hose = `M0 ${GROUND - 3}C70 ${GROUND - 3} 236 ${GROUND + 1} ${hx + 26} ${GROUND - 26}C${hx + 34} ${GROUND - 48} ${hx + 10} ${hy + 22} ${hx} ${hy}`;
  return (
    <Scene>
      <path d={hose} strokeWidth="2.5" stroke="var(--d-line)" />
      <H1 x={208} y={y} scale={scale} />
    </Scene>
  );
}

function Plan() {
  const { x, y, w, h, cols, rows } = TOWER;
  const at = { ...TOWER, x: x - 118 };
  const step = (h - 12) / rows;
  // The flight, floor by floor, down the face and back up to the dock.
  let path = `M${at.x + 52} ${y - 24}V${y + 6 + step / 2}`;
  for (let r = 0; r < rows; r++) {
    const row = y + 6 + step * (r + 0.5);
    const [from, to] = r % 2 ? [at.x + w - 16, at.x + 16] : [at.x + 16, at.x + w - 16];
    path += `L${from} ${row.toFixed(1)}L${to} ${row.toFixed(1)}`;
  }
  return (
    <Scene>
      <Facade {...at} pane={() => "off"} floors />
      {Array.from({ length: cols - 1 }, (_, c) => (
        <path key={c} d={`M${at.x + 6 + ((w - 12) * (c + 1)) / cols} ${y}V${GROUND}`} stroke="var(--d-soft)" strokeWidth="1" strokeOpacity=".7" />
      ))}
      <Dock x={at.x + 52} y={y} scale={0.56} open />
      <path d={path} pathLength={100} strokeWidth="2.5" stroke="var(--d-line)" className={styles.flight} />
      <circle cx={at.x + 52} cy={y - 24} r="4.5" fill="var(--d-face)" strokeWidth="2.5" stroke="var(--d-line)" />
      {/* Its height and its width, as an architect marks them. */}
      <g stroke="var(--d-line)" strokeWidth="1">
        <path d={`M${at.x + w + 12} ${y}h32M${at.x + w + 34} ${y - 6}V${GROUND}M${at.x + w + 29} ${y + 5}l10-10M${at.x + w + 29} ${GROUND + 5}l10-10`} />
        <path d={`M${at.x - 12} ${y}h-32M${at.x - 34} ${y - 6}V${y + step * 4 + 6}M${at.x - 39} ${y + 5}l10-10M${at.x - 12} ${y + step * 4 + 6}h-32M${at.x - 39} ${y + step * 4 + 11}l10-10`} strokeOpacity=".55" />
      </g>
    </Scene>
  );
}
