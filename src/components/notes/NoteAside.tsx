"use client";

import { useEffect, useState, type ReactNode } from "react";
import { LegalToc } from "@/components/blocks/LegalToc";
import s from "./Notes.module.css";

/**
 * The note's left column from 1024: its contents, and under them one small ask (`children`) that fades in once In
 * short has gone by and out again as the note's own ask arrives, so the two never show together. It is a second way
 * to that ask, so without JavaScript, or in a short window, it is simply not there.
 */
export function NoteAside({ items, className = "", children }: { items: readonly { id: string; title: string }[]; className?: string; children: ReactNode }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const short = document.getElementById("in-short")?.closest("section");
    const ask = document.getElementById("note-ask");
    if (!short || !ask) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      setShown(short.getBoundingClientRect().bottom < 88 && ask.getBoundingClientRect().top > window.innerHeight * 0.9);
    };
    const queue = () => {
      frame ||= requestAnimationFrame(read);
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);
  return (
    <div className={`hidden lg:sticky lg:top-[calc(var(--nav-h)+2rem)] lg:block lg:self-start ${className}`}>
      <LegalToc items={items} className="lg:static!" />
      <div className={`${s.aside} mt-7 mr-4`} data-shown={shown ? "" : undefined}>
        {children}
      </div>
    </div>
  );
}
