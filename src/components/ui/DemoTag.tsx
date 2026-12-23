/**
 * The Demo data tag every coded screen carries (CLAUDE.md): a small hard-cornered label, its ink at 4.5:1 or
 * more on its own ground, so it reads wherever the screen stands. `solid` gives it a chip of its own, for a
 * screen with no plain ground under it (a drawing, a scene).
 */
export function DemoTag({ on = "light", solid = false, className = "" }: { on?: "light" | "dark"; solid?: boolean; className?: string }) {
  const tone = on === "light" ? `border-line text-muted ${solid ? "bg-white" : ""}` : `border-white/15 text-white/80 ${solid ? "bg-ink-raised" : ""}`;
  return <span className={`shrink-0 whitespace-nowrap rounded-hard border px-1.5 py-[0.1875rem] text-[0.75rem] leading-none ${tone} ${className}`}>Demo data</span>;
}
