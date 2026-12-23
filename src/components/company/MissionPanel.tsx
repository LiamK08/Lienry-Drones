"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Action, ImageRef } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { PaneField } from "@/components/ui/PaneField";
import { Picture } from "@/components/ui/Picture";
import s from "./MissionPanel.module.css";

type Still = ImageRef & { zoom?: number };

const R = 47.6;
const GAP = 5;
const arc = (i: number) => {
  const a0 = ((i * 90 - 90 + GAP) * Math.PI) / 180;
  const a1 = (((i + 1) * 90 - 90 - GAP) * Math.PI) / 180;
  const p = (a: number) => `${(50 + R * Math.cos(a)).toFixed(2)} ${(50 + R * Math.sin(a)).toFixed(2)}`;
  return `M${p(a0)}A${R} ${R} 0 0 1 ${p(a1)}`;
};

export function MissionPanel({ line, action, stills }: { line: string; action: Action; stills: readonly Still[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let onScreen = true;
    const sync = () => {
      if (onScreen && document.visibilityState === "visible") delete el.dataset.hold;
      else el.dataset.hold = "";
    };
    const io = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      // A still waiting under the wash's edge can be passed over by lazy loading, and would then turn up blurred.
      if (onScreen) for (const img of el.querySelectorAll("img")) img.loading = "eager";
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <section id="mission" data-band="mission" data-tone="plaster" data-pad="none" aria-label="Our mission" className="page-x relative bg-plaster">
      <div className="on-dark on-accent relative z-10 mx-auto -mt-20 w-full max-w-[62.5rem] rounded-panel bg-accent text-white shadow-float">
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-panel">
          <PaneField tone="accent" at={[100, 100]} drift={[-40, -30]} className="inset-0" />
        </div>
        <div className="relative flex flex-col items-center gap-10 px-6 pb-10 md:flex-row md:gap-14 md:px-14 md:py-12">
          <div ref={root} data-paused={paused ? "" : undefined} className={`${s.root} ${s.loop} relative -mt-24 size-[13.5rem] shrink-0 md:mt-0 md:size-[18.75rem]`}>
            <div className="absolute inset-[5%] overflow-hidden rounded-pill bg-accent-hover">
              {stills.map((im, i) => (
                <div key={im.id} className={s.still} style={{ "--zoom": im.zoom ?? 1 } as CSSProperties}>
                  <Picture id={im.id} alt={im.alt} position={im.position} aspect="1/1" rounded="none" priority={i === 0} sizes="(min-width: 768px) 270px, 195px" />
                </div>
              ))}
              <div aria-hidden="true" className={s.edge}>
                <svg viewBox="0 0 100 100" className="size-full overflow-visible" fill="none">
                  <path d="M12-2-12 102" stroke="var(--color-white)" strokeWidth="1.4" />
                  <path d="M8-2-16 102" stroke="var(--color-accent-on-dark)" strokeOpacity=".55" strokeWidth="6" />
                </svg>
              </div>
            </div>
            <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 size-full" fill="none" strokeWidth="1" strokeLinecap="round">
              {stills.map((im, i) => (
                <g key={im.id}>
                  <path d={arc(i)} stroke="var(--color-white)" strokeOpacity=".28" />
                  <path d={arc(i)} pathLength={100} className={s.time} style={{ animationDelay: `calc(${i * 3 - 12}s + var(--from))` }} stroke="var(--color-white)" />
                </g>
              ))}
            </svg>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play the pictures" : "Pause the pictures"}
              className={`${s.pause} absolute bottom-[6%] right-[6%] flex size-11 items-center justify-center rounded-pill bg-white text-accent shadow-float transition-[background-color] duration-200 ease-instrument hover:bg-tint focus-visible:bg-tint`}
            >
              <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden="true">
                {paused ? <path d="M5 3.5v9l7.5-4.5z" /> : <path d="M4.5 3.5h2.25v9H4.5zM9.25 3.5h2.25v9H9.25z" />}
              </svg>
            </button>
          </div>
          <div className="flex flex-col items-center gap-7 text-center md:items-start md:text-left">
            <p className="font-display text-h3 text-balance text-white">{line}</p>
            <Button href={action.href} variant="glass" arrow>
              {action.label}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
