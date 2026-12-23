import { companyPage } from "@/content/company";
import { Band } from "@/components/ui/Band";
import { Headline } from "@/components/ui/SectionHead";
import { Drones, Finished } from "./TowerStreet";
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
        <Finished w={1440} h={800} words={{ half: 256, foot: 474 }} className="max-md:hidden" />
        <Finished w={390} h={640} words={{ half: 130, foot: 250 }} className="md:hidden" />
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
