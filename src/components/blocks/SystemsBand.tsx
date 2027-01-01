import type { Action, ImageRef } from "@/lib/types";
import { Band, Container } from "@/components/ui/Band";
import { Button } from "@/components/ui/Button";
import { Picture } from "@/components/ui/Picture";
import { SectionHead } from "@/components/ui/SectionHead";
import styles from "./SystemsBand.module.css";

export type SystemColumn = {
  id: string;
  /** The column's title, its h3. */
  lead: string;
  /** What sets this system apart, in the outlined tag beside the title ("Under 30 metres"). */
  fact: string;
  ticks: readonly string[];
  action: Action;
  /** A still its own page already uses. */
  image: ImageRef;
};

function Tick() {
  return (
    <svg viewBox="0 0 16 16" className="mt-1 size-4 shrink-0 text-dot" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m2.75 8.5 3.5 3.5 7-8" />
    </svg>
  );
}

/**
 * The two systems on night, side by side from 1024: each still stands straight on the band and sinks into it at
 * its foot, where the system's title, what sets it apart, its ticks and its pill stand on the band itself (no box
 * round either). Under both, ruled off, what the two share. The band keeps the `id` the Trailer part's link lands on.
 */
export function SystemsBand({ id, headline, intro, columns, shared }: { id: string; headline: string; intro?: string; columns: readonly SystemColumn[]; shared: { title: string; items: readonly string[] } }) {
  return (
    <Band id={id} tone="night" labelledBy={`${id}-heading`} className="scroll-mt-24">
      <Container>
        <SectionHead id={`${id}-heading`} layout="center" size="h2" headline={headline} intro={intro} />
        <ul className="mt-(--head-gap) grid gap-y-16 lg:grid-cols-2 lg:gap-x-(--gutter)">
          {columns.map((c) => (
            <li key={c.id} className="group flex flex-col">
              <div className={styles.still}>
                <Picture id={c.image.id} alt={c.image.alt} position={c.image.position} fit="fill" rounded="image" zoom sizes="(min-width: 1248px) 640px, (min-width: 1024px) 54vw, 100vw" className="absolute inset-0" />
              </div>
              <div className="relative -mt-10 flex flex-1 flex-col md:px-6 lg:px-0">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                  <h3 className="text-h3 text-fg">{c.lead}</h3>
                  <p className="rounded-pill border border-white/45 px-3 py-1.5 text-small leading-none text-fg">{c.fact}</p>
                </div>
                <ul className="mt-6 grid gap-x-(--gutter) gap-y-3 sm:grid-cols-2 min-[75rem]:grid-cols-[max-content_minmax(0,1fr)]">
                  {c.ticks.map((t) => (
                    <li key={t} className="flex gap-2.5 text-[0.9375rem] leading-[1.45] text-fg-muted">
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
        {/* What both share: one hairline row from 1024, a ruled list below it. */}
        <div className="mt-16 border-y border-white/16 lg:mt-20 lg:grid lg:grid-cols-4 lg:divide-x lg:divide-white/16">
          <p className="py-5 font-display text-row text-fg lg:py-7 lg:pr-6">{shared.title}</p>
          {shared.items.map((t) => (
            <p key={t} className="flex max-w-none gap-2.5 border-t border-white/16 py-4 text-body leading-[1.45] text-fg-muted lg:border-t-0 lg:px-6 lg:py-7">
              <Tick />
              {t}
            </p>
          ))}
        </div>
      </Container>
    </Band>
  );
}
