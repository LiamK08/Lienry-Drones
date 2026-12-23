"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePageVisible } from "@/components/home/useScenes";
import { useRevealPhase } from "@/components/ui/Reveal";

/**
 * What a row's card needs from the client, and nothing more: whether it has arrived (`data-arrive`, Reveal's own
 * phases, so the server's markup stands finished) and whether it is on screen in a visible tab (`data-live`, the
 * only time its one small motion runs). All the motion is CSS (RowPanel.module.css).
 */
export function RowLife({ className, children }: { className?: string; children: ReactNode }) {
  const [ref, phase] = useRevealPhase<HTMLDivElement>(true);
  const [near, setNear] = useState(false);
  const visible = usePageVisible();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => setNear(entries[entries.length - 1].isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return (
    <div ref={ref} className={className} data-arrive={phase} data-live={near && visible ? "" : undefined}>
      {children}
    </div>
  );
}
