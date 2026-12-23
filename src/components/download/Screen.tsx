import type { CSSProperties, ReactNode } from "react";
import { DemoTag } from "@/components/ui/DemoTag";

/**
 * A coded product screen: a white card with its title, a muted line and the Demo data tag on its own white
 * ground, then what it shows. One image to assistive technology, described by `label`.
 */
export function Screen({ label, title, sub, className = "", order = 0, children }: { label: string; title: string; sub?: string; className?: string; /** Its turn as the picture's cards arrive. */ order?: number; children?: ReactNode }) {
  return (
    <div
      data-ui=""
      data-demo=""
      role="img"
      aria-label={`${label} Demo data.`}
      style={{ "--i": order } as CSSProperties}
      className={`flex flex-col rounded-card bg-white text-ink shadow-float forced-colors:outline forced-colors:outline-1 forced-colors:outline-[CanvasText] ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-small font-semibold leading-[1.2] tracking-[-0.02em]">{title}</span>
          {sub ? <span className="mt-1 block text-caption leading-[1.2] text-muted">{sub}</span> : null}
        </span>
        <DemoTag />
      </div>
      {children}
    </div>
  );
}

const chips = {
  live: "bg-accent text-white",
  done: "bg-tint text-accent",
  debris: "bg-fit-partly-soft text-debris-text",
  quiet: "bg-paper text-muted",
} as const;

/** A row's or a card's state, in one word or two. */
export function Chip({ tone, className = "", children }: { tone: keyof typeof chips; className?: string; children: ReactNode }) {
  return <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-hard px-2 py-1 text-[0.75rem] font-medium leading-none tabular-nums ${chips[tone]} ${className}`}>{children}</span>;
}
