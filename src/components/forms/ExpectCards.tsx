import type { ImageRef } from "@/lib/types";
import { fitCheck } from "@/content/home";
import { Band, Container } from "@/components/ui/Band";
import { Picture } from "@/components/ui/Picture";

type PictureCard = { title: string; line: string; image: ImageRef };

type ExpectCardsProps = {
  id: string;
  headline: string;
  building: PictureCard;
  system: PictureCard & { chip: string };
  next: { title: string; steps: readonly { n: string; text: string }[] };
};

/** A 16px tick in a 24px box. */
function Tick({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={`size-6 shrink-0 p-1 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 8.5 3 3 7-7" />
    </svg>
  );
}

const sizes = "(min-width: 1280px) 336px, (min-width: 768px) 30vw, calc(100vw - 4.5rem)";

/**
 * What to expect (/register-interest, under the form band; enquiry-expect-cards): the inner section title
 * centred, then three tall cards (the card corners) on the pale tint, the accent and night. Each opens on
 * its title (the card-title step) and one line. The first two end on an existing still (the image
 * corners, 4:3) with a coded detail over its foot: the fit check's first question as a row with its three
 * answers, Yes chosen; then a small chip naming the software preview and its Demo data. The night card is
 * what happens next, its three steps as a checklist. The details are decoration (the lines say the same),
 * so they are hidden from assistive technology. The cards are not links: no hover. One column below 768.
 */
export function ExpectCards({ id, headline, building, system, next }: ExpectCardsProps) {
  const question = fitCheck.groups[0].questions[0];
  return (
    <Band id={id} tone="paper" labelledBy={`${id}-heading`}>
      <Container>
        <h2 id={`${id}-heading`} className="mx-auto max-w-[40rem] text-center text-h2s text-balance">
          {headline}
        </h2>
        <ul className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3 md:gap-6">
          <li className="flex flex-col rounded-card bg-tint p-6 lg:p-8">
            <h3 className="text-h3 text-balance text-ink">{building.title}</h3>
            <p className="mt-3 text-body leading-[1.6] text-fg-muted">{building.line}</p>
            <div className="relative mt-8 md:mt-auto md:pt-8">
              <Picture id={building.image.id} alt={building.image.alt} position={building.image.position} aspect="4/3" rounded="image" sizes={sizes} />
              <div aria-hidden="true" className="absolute inset-x-3 bottom-3 rounded-card bg-white p-3 shadow-[0_12px_28px_-12px_rgb(17_26_34/0.35)]">
                <p className="text-caption font-medium leading-[1.4] text-ink">{question.text}</p>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {fitCheck.answers.map((a, i) => (
                    <span
                      key={a.id}
                      className={`flex h-7 items-center justify-center rounded-pill border text-caption font-medium ${i === 0 ? "border-accent bg-tint text-accent" : "border-line text-muted"}`}
                    >
                      {a.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </li>
          <li className="on-dark flex flex-col rounded-card bg-accent p-6 lg:p-8">
            <h3 className="text-h3 text-balance text-white">{system.title}</h3>
            <p className="mt-3 text-body leading-[1.6] text-white/85">{system.line}</p>
            <div className="relative mt-8 md:mt-auto md:pt-8">
              <Picture id={system.image.id} alt={system.image.alt} position={system.image.position} aspect="4/3" rounded="image" sizes={sizes} />
              <p aria-hidden="true" className="absolute bottom-3 left-3 flex items-center gap-2 rounded-pill bg-white py-1.5 pl-2.5 pr-1.5 text-caption font-medium leading-none text-ink shadow-[0_12px_28px_-12px_rgb(17_26_34/0.35)]">
                <span className="size-1.5 rounded-pill bg-accent" />
                {system.chip}
                <span className="rounded-pill bg-tint px-2 py-1 text-accent">Demo data</span>
              </p>
            </div>
          </li>
          <li className="on-dark flex flex-col rounded-card bg-night p-6 lg:p-8">
            <h3 className="text-h3 text-balance text-white">{next.title}</h3>
            <ol className="mt-6 flex flex-col gap-3 md:mt-auto md:pt-8">
              {next.steps.map((s) => (
                <li key={s.n} className="flex items-start gap-3 rounded-card bg-ink-raised p-4 text-body leading-[1.5] text-white">
                  <Tick className="text-accent-on-dark" />
                  <span>{s.text}</span>
                </li>
              ))}
            </ol>
          </li>
        </ul>
      </Container>
    </Band>
  );
}
