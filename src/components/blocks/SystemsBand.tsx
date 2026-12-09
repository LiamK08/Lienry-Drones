import type { Action, ImageRef } from "@/lib/types";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Picture } from "@/components/ui/Picture";
import { SectionHead } from "@/components/ui/SectionHead";

export type SystemColumn = {
  id: string;
  /** The column's small tag ("Commercial"): a card label, never a label above the band's heading. */
  tag: string;
  /** The column's lead line, its h3. */
  lead: string;
  ticks: readonly string[];
  action: Action;
  /** A still its own page already uses. */
  image: ImageRef;
};

/** A tick on night: a 20px square at 10% white with the 4px corners, the tick in the night's pale glass blue. */
function Tick() {
  return (
    <span aria-hidden="true" className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-hard bg-white/10 text-dot">
      <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="m4.25 8.25 2.5 2.5 5-5.5" />
      </svg>
    </span>
  );
}

/**
 * The two systems as a night band (the reference's two-audience band): a centred head, then the systems
 * side by side from 1024 (six columns each), stacked below it. Each column is a card one step lighter
 * than the night (white at 5%, a 10% white edge): its still in the image frame, a small tag, the lead in
 * the serif, four ticks and a pill to its page. Under both, ruled off, what the two share. The band keeps
 * the `id` the six parts' Dock link lands on (#systems).
 */
export function SystemsBand({ id, headline, intro, columns, shared }: { id: string; headline: string; intro?: string; columns: readonly SystemColumn[]; shared: { title: string; items: readonly string[] } }) {
  return (
    <Band id={id} tone="night" labelledBy={`${id}-heading`} className="scroll-mt-24">
      <Container>
        <SectionHead id={`${id}-heading`} layout="center" size="h2s" headline={headline} intro={intro} />
        <ul className="mt-(--head-gap) grid gap-4 md:gap-6 lg:grid-cols-2 lg:gap-x-(--gutter)">
          {columns.map((c) => (
            <li key={c.id} className="flex flex-col overflow-hidden rounded-card border border-white/10 bg-white/5">
              <Picture id={c.image.id} alt={c.image.alt} position={c.image.position} aspect="16/9" rounded="none" sizes="(min-width: 1248px) 588px, (min-width: 1024px) calc(50vw - 36px), (min-width: 768px) calc(100vw - 3rem), calc(100vw - 2.5rem)" />
              <div className="flex flex-1 flex-col p-6 md:p-8">
                <span className="self-start rounded-hard bg-white/10 px-2 py-1 text-small font-medium leading-none text-dot">{c.tag}</span>
                <h3 className="mt-4 text-balance font-display text-[1.375rem] leading-[1.25] tracking-[-0.01em] text-fg md:text-[1.5rem]">{c.lead}</h3>
                <ul className="mt-6 space-y-3">
                  {c.ticks.map((t) => (
                    <li key={t} className="flex gap-3 text-body leading-[1.5] text-fg">
                      <Tick />
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-8">
                  <Button href={c.action.href} arrow>
                    {c.action.label}
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        {/* What both share, ruled off under the pair: the title, then its three facts in a row from 768. */}
        <div className="mt-10 border-t border-white/10 pt-8 md:mt-12 lg:grid lg:grid-cols-12 lg:gap-x-(--gutter)">
          <p className="text-body font-medium leading-[1.5] text-fg lg:col-span-3">{shared.title}</p>
          <ul className="mt-4 grid gap-3 md:grid-cols-3 md:gap-x-(--gutter) lg:col-span-9 lg:mt-0">
            {shared.items.map((t) => (
              <li key={t} className="flex gap-3 text-body leading-[1.5] text-fg-muted">
                <Tick />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </Band>
  );
}
