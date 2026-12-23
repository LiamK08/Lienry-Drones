import { CELL_COUNT, FLOORS } from "@/components/three/software/dims";
import { project, zones } from "@/content/software";
import type { ImageRef } from "@/lib/types";
import { RowLife } from "@/components/blocks/RowLife";
import { Band, Container } from "@/components/ui/Band";
import { Picture } from "@/components/ui/Picture";
import { Headline } from "@/components/ui/SectionHead";
import { COLS, mapPath } from "./FacadeMap";
import { Chip, Screen } from "./Screen";
import s from "./NightScene.module.css";

const PITCH = [9.6, 9.6] as const;
const GAP = 12;
const north = COLS.N * PITCH[0];
const box = `0 0 ${north + GAP + COLS.E * PITCH[0] - 1.5} ${FLOORS * PITCH[1] - 1.5}`;
// The hero window's own moment: the north face washed, the east face half way down.
const EAST_AT = 6;
const washed = (f: number) => f >= EAST_AT;

const done = zones.map((_, i) => (i === 0 ? "Washed" : i === 1 ? "Washing" : "Queued"));

/**
 * The page's night: the drone at work in one very wide still, and a sheet of glass laid across its foot holding
 * the three things the software keeps, in falling height: the plan, the live wash and the record. They rise in
 * that order. On a phone the still stands first and the cards are a row to swipe.
 */
export function NightScene({ id, headline, emphasis, intro, note, image }: { id: string; headline: string; emphasis: string; intro: string; note: string; image: ImageRef }) {
  return (
    <Band id={id} tone="night" pad="none" labelledBy={`${id}-heading`} className={`ground-deep overflow-clip ${s.band}`}>
      <Container>
        <div className="mx-auto max-w-[52rem] text-center">
          <h2 id={`${id}-heading`} className="em-accent text-balance text-display">
            <Headline text={headline} emphasis={emphasis} />
          </h2>
          <p className="mx-auto mt-5 max-w-[34rem] text-balance text-lead text-fg-muted">{intro}</p>
        </div>
        <RowLife className={s.scene}>
          <div className={s.still}>
            <Picture id={image.id} alt={image.alt} fit="fill" rounded="none" sizes="(min-width: 1248px) 1560px, (min-width: 768px) 130vw, 130vw" className="absolute inset-0" imgClassName={s.img} />
          </div>
          <span aria-hidden="true" data-glass-plate="smoke" className={s.glass} />
          <div role="group" aria-label="The plan, the live wash and the record. Scroll sideways to see each one." tabIndex={0} className={s.cards}>
            <Screen
              order={0}
              label={`The wash plan, four zones in order: ${zones.map((z) => `${z.name.toLowerCase()}, ${z.surface.toLowerCase()}`).join("; ")}.`}
              title="Wash plan"
              sub={project.name}
              className={`${s.card} ${s.plan} p-5`}
            >
              <ol className="relative mt-4 flex flex-1 flex-col justify-between">
                <li aria-hidden="true" className={s.rail} />
                {zones.map((z, i) => (
                  <li key={z.id} className="relative flex items-center gap-3">
                    <span className={`flex size-7 shrink-0 items-center justify-center rounded-pill text-[0.75rem] font-semibold leading-none tabular-nums ${i === 0 ? "bg-accent text-white" : i === 1 ? "border-2 border-accent bg-white text-accent" : "border border-hairline bg-white text-muted"}`}>{z.order}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-small font-medium leading-[1.2] tracking-[-0.015em]">{z.name}</span>
                      <span className="mt-0.5 block text-[0.75rem] leading-[1.2] text-muted">{z.surface}</span>
                    </span>
                    <span className={`text-[0.75rem] leading-none ${i === 1 ? "font-semibold text-accent" : "text-muted"}`}>{done[i]}</span>
                  </li>
                ))}
              </ol>
            </Screen>
            <Screen order={1} label={`The wash as it runs: the north facade washed, the east facade half way down, on floor ${EAST_AT} of ${FLOORS}.`} title="Live wash" sub={zones[1].name} className={`${s.card} ${s.live} p-5`}>
              <svg viewBox={box} className="mt-4 w-full" aria-hidden="true">
                <path d={mapPath("N", PITCH)} fill="var(--color-accent)" />
                <g transform={`translate(${north + GAP} 0)`}>
                  <path d={mapPath("E", PITCH, (f) => washed(f))} fill="var(--color-accent)" />
                  <path d={mapPath("E", PITCH, (f) => !washed(f))} fill="var(--color-map-pending)" />
                  <path d={mapPath("E", PITCH, (f, b) => f === EAST_AT - 1 && b < 6)} fill="var(--color-map-half)" />
                  <path d={mapPath("E", PITCH, (f, b) => f === EAST_AT - 1 && b === 6)} fill="var(--color-water)" className={s.beat} />
                </g>
              </svg>
              <span className="mt-auto flex items-center justify-between pt-3 text-small leading-none">
                <span>
                  <span className="text-muted">Floor</span> <span className="font-semibold tabular-nums">{EAST_AT}</span> <span className="text-muted">of {FLOORS}</span>
                </span>
                <Chip tone="live">Washing</Chip>
              </span>
            </Screen>
            <Screen order={2} label={`The record: ${CELL_COUNT} panels scanned, ${project.debrisZones} zones of debris found on the last scan, ${project.scanAge} ago, and the next clean on Thursday at 07:00.`} title="Record" sub={`Scanned ${project.scanAge} ago`} className={`${s.card} ${s.record} p-5`}>
              <span className="mt-auto flex items-center justify-between border-t border-line py-2.5 text-small leading-[1.2]">
                <span>Panels scanned</span>
                <span className="font-semibold tabular-nums">{CELL_COUNT}</span>
              </span>
              <span className="flex items-center justify-between border-t border-line py-2.5 text-small leading-[1.2]">
                <span>Debris found</span>
                <Chip tone="debris">{`${project.debrisZones} zones`}</Chip>
              </span>
              <span className="flex items-center justify-between border-t border-line pt-3 text-small leading-[1.2]">
                <span>Next clean</span>
                <span className="font-semibold tabular-nums">{project.nextClean}</span>
              </span>
            </Screen>
          </div>
        </RowLife>
        <p className="mx-auto mt-8 text-center text-small text-fg-muted">{note}</p>
      </Container>
    </Band>
  );
}
