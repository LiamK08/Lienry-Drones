import { fitCheck } from "@/content/home";
import { FitCheck } from "@/components/blocks/FitCheck";
import { Band, Container } from "@/components/ui/Band";
import { SectionHead } from "@/components/ui/SectionHead";

/** The fit check on the home page: its question and one line over the console, on white washing to sky. */
export function WhyFit() {
  return (
    <Band id="fit-check" tone="plaster" labelledBy="fit-heading" className="ground-wash">
      <Container>
        <SectionHead id="fit-heading" layout="center" headline={fitCheck.title} emphasis={fitCheck.emphasis} intro={fitCheck.intro} />
        <div className="mt-(--head-gap)">
          <FitCheck />
        </div>
      </Container>
    </Band>
  );
}
