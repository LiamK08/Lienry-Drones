"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import s from "./HeroDemoCard.module.css";

/**
 * What holds a hero's story (HeroStory, drawn on the server): it plays only while on screen in a visible tab
 * (`data-hold` otherwise, set with no re-render), holds under a mouse and keyboard focus, and stops for good
 * on the round button. Under reduced motion, or without JavaScript (where nothing could hold it), the story
 * stands at its end and the button is not shown.
 *
 * `className` places the card over the still; `buttonClassName` places the button.
 */
export function HeroDemoCard({ className = "", buttonClassName = "", children }: { className?: string; buttonClassName?: string; children: ReactNode }) {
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
    <div ref={root} className={s.root} data-paused={paused ? "" : undefined}>
      <div className={`${s.place} ${className}`}>
        <div data-hero-deck="" className={s.deck}>
          {children}
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play the demo card" : "Pause the demo card"}
          className={`${s.pause} absolute flex size-11 items-center justify-center rounded-pill bg-white text-ink shadow-float transition-[background-color] duration-200 ease-instrument hover:bg-tint focus-visible:bg-tint ${buttonClassName}`}
        >
          <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true">
            {paused ? <path d="M5 3.5v9l7.5-4.5z" /> : <path d="M4.5 3.5h2.25v9H4.5zM9.25 3.5h2.25v9H9.25z" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
