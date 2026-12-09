// The way back up to the fit check from the sections under it: a stand-alone `.link` with an up arrow
// that lifts 2px on hover and keyboard focus (none under reduced motion). An in-page anchor, so the
// next Tab after it lands in the check.

const up = (
  <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0 transition-[translate] duration-200 ease-instrument motion-safe:group-hover:-translate-y-0.5 motion-safe:group-focus-visible:-translate-y-0.5 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
  </svg>
);

export type Back = { to: string; label: string };

export function UpLink({ back, className = "" }: { back: Back; className?: string }) {
  return (
    <a href={`#${back.to}`} className={`link group inline-flex min-h-11 items-center gap-1.5 text-small font-medium ${className}`}>
      {back.label}
      {up}
    </a>
  );
}
