import { companyPage } from "@/content/company";
import { Dock, Drawing, H1, H1_AT } from "@/components/drawings/kit";
import { Band } from "@/components/ui/Band";
import { Headline } from "@/components/ui/SectionHead";
import { createStreet, drawn, edges, type Words } from "./canyon";
import { TowerWash } from "./TowerWash";
import s from "./PaneTowers.module.css";

/**
 * /company's statement: one line at the end of a street of glass towers, seen from the ground at night. Two drones
 * come out of their docks on the roofs and wash the street clean as the band arrives (TowerWash); the clean glass
 * gives back the light at the end of the street, so the band brightens around the words. The words stand in the
 * sky between the towers at every width, never over a pane: beside the towers where there is room, above them on a
 * phone. The server draws the finished street, for a page without JavaScript.
 */
export function PaneTowers() {
  const { towers } = companyPage;
  return (
    <Band id="towers" tone="night" pad="none" labelledBy="towers-heading" className="overflow-hidden px-0!">
      <TowerWash drones={<Drones />}>
        <div aria-hidden="true" className={s.sky} />
        <Finished w={1440} h={800} words={{ half: 256, top: 190, foot: 474 }} className="max-md:hidden" />
        <Finished w={390} h={640} words={{ half: 130, top: 76, foot: 250 }} className="md:hidden" />
        <div className="pointer-events-none relative px-(--page-margin) pt-16 text-center md:pt-24 lg:pt-44">
          <h2 id="towers-heading" data-words="" className="em-accent mx-auto max-w-[46rem] text-statement text-white">
            <Headline text={towers.headline} emphasis={towers.emphasis} />
          </h2>
          <p data-words="" className="mx-auto mt-6 max-w-[17rem] text-lead leading-[1.5] text-balance text-white md:mt-8 md:max-w-[34rem]">
            {towers.line}
          </p>
        </div>
      </TowerWash>
    </Band>
  );
}

/** The docks, the hoses and the drones, placed by TowerWash on every frame. */
function Drones() {
  const [nx, ny] = H1_AT.nozzle;
  return (
    <Drawing ground="night" className="absolute inset-0 size-full overflow-visible">
      <defs>
        <radialGradient id="towers-mist">
          <stop offset="0" stopColor="var(--color-white)" stopOpacity=".75" />
          <stop offset=".45" stopColor="var(--color-accent-on-dark)" stopOpacity=".28" />
          <stop offset="1" stopColor="var(--color-accent-on-dark)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path data-part="edge" stroke="var(--color-accent-on-dark)" strokeOpacity=".8" />
      <path data-part="edge" stroke="var(--color-accent-on-dark)" strokeOpacity=".5" strokeWidth="1.25" />
      <path data-part="edge" stroke="var(--color-accent-on-dark)" strokeOpacity=".4" strokeWidth="1" />
      {[0, 1].map((i) => (
        <g key={i} data-part="dock">
          <Dock open />
        </g>
      ))}
      {[0, 1].map((i) => (
        <g key={i}>
          <path data-part="hose" stroke="var(--color-night)" strokeWidth="6" strokeOpacity=".7" />
          <path data-part="hose" stroke="var(--color-accent-on-dark)" strokeWidth="2.5" />
        </g>
      ))}
      {[0, 1].map((i) => (
        <g key={i} data-part="jet" opacity="0" className={s.jet}>
          <g transform={i ? "scale(-1 1)" : undefined}>
            <ellipse cx={nx - 62} cy={ny + 6} rx="58" ry="66" fill="url(#towers-mist)" />
            {[-0.42, -0.2, 0, 0.2, 0.42].map((k) => (
              <path key={k} d={`M${nx - 2} ${ny + k * 8}l-62 ${62 * k}`} stroke="var(--color-white)" strokeWidth="2" strokeOpacity={1 - Math.abs(k)} />
            ))}
          </g>
        </g>
      ))}
      {[0, 1].map((i) => (
        <g key={i} data-part="drone" className={s.drone}>
          <H1 facing={i ? "right" : "left"} />
        </g>
      ))}
    </Drawing>
  );
}

function Finished({ w, h, words, className }: { w: number; h: number; words: Words; className: string }) {
  const street = createStreet(w, h, words);
  const id = `towers-glass-${w}`;
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMax slice" fill="none" className={`${s.drawn} ${className}`}>
      <defs>
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={street.eye[0]} cy={street.eye[1]} r={w * 0.52}>
          <stop offset=".2" stopColor="var(--color-water)" />
          <stop offset=".55" stopColor="var(--color-accent-on-night)" />
          <stop offset="1" stopColor="var(--color-accent)" />
        </radialGradient>
      </defs>
      {street.faces.map((f, i) => {
        const d = drawn(f);
        return (
          <g key={i}>
            <path d={d.outline} fill={`url(#${id})`} />
            <path d={d.seams} stroke="var(--color-night)" strokeWidth={d.gap.toFixed(1)} />
          </g>
        );
      })}
      <path d={edges(street, 1)} stroke="var(--color-accent-on-dark)" strokeWidth="1.5" strokeOpacity=".8" />
      <Drawing ground="night" className="overflow-visible">
        {street.docks.map(([x, y], i) => (
          <Dock key={i} x={x} y={y} scale={street.dock} open />
        ))}
      </Drawing>
    </svg>
  );
}
