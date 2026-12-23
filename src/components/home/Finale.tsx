import { finale } from "@/content/home";
import { BookingCard } from "@/components/forms/BookingCard";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Picture } from "@/components/ui/Picture";
import { Headline } from "@/components/ui/SectionHead";
import { FinaleScene } from "@/components/home/FinaleScene";
import s from "./Finale.module.css";

export function Finale() {
  return (
    <Band id="book-a-call" tone="night" pad="none" labelledBy="finale-heading" className={`${s.band} isolate overflow-clip`}>
      <FinaleScene>
        <div data-frame="" className={s.frame}>
          <Picture id={finale.image.id} alt={finale.image.alt} fit="fill" rounded="none" sizes="(min-width: 1200px) 1920px, (min-width: 768px) 1632px, 206vw" className="h-full" />
          <div aria-hidden="true" className={s.unlit} />
          <div aria-hidden="true" className={s.light}>
            <div className={s.glow} />
          </div>
        </div>
      </FinaleScene>
      <Container className={s.grid}>
        <h2 id="finale-heading" className={`${s.line} text-statement text-white [&_em]:block [&_em]:text-(--s-accent)`}>
          <Headline text={finale.headline} emphasis={finale.emphasis} />
        </h2>
        <div className={s.words}>
          <p className={`${s.lead} text-lead text-white`}>{finale.lead}</p>
          <ul className={`${s.ticks} flex flex-col gap-2`}>
            {finale.ticks.map((t) => (
              <li key={t} className="flex items-start gap-3 text-body leading-[1.5] text-white">
                <svg viewBox="0 0 20 20" aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-(--s-accent)" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m4.5 10.5 3.6 3.6 7.4-8" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
          <Button variant="tertiary" href={finale.link.href} arrow className={`${s.link} [--s-link:var(--color-white)] [--s-link-hover:var(--color-white)]`}>
            {finale.link.label}
          </Button>
        </div>
        <div className={`${s.card} on-light rounded-card bg-white text-ink shadow-float`}>
          <h3 className="text-h3">{finale.card.title}</h3>
          <p className="mt-1 text-small text-muted">{finale.card.note}</p>
          <div className="mt-5 border-t border-line pt-5">
            <BookingCard scene />
          </div>
        </div>
      </Container>
    </Band>
  );
}
