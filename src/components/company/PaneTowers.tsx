import { companyPage } from "@/content/company";
import { Band, Container } from "@/components/ui/Band";
import { Headline } from "@/components/ui/SectionHead";

/** /company's statement: one line between two glass towers being washed. */
export function PaneTowers() {
  const { towers } = companyPage;
  return (
    <Band id="towers" tone="night" labelledBy="towers-heading">
      <Container>
        <h2 id="towers-heading" className="em-accent mx-auto max-w-[46rem] text-center text-statement text-white">
          <Headline text={towers.headline} emphasis={towers.emphasis} />
        </h2>
        <p className="mx-auto mt-8 max-w-[34rem] text-center text-lead leading-[1.55] text-fg-muted">{towers.line}</p>
      </Container>
    </Band>
  );
}
