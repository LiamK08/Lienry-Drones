"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { film } from "@/content/home";
import { bindPlayback } from "@/lib/video";
import { IconButton } from "@/components/ui/IconButton";
import styles from "./FilmFrame.module.css";

/** Seconds as a running time: 15 is 0:15. */
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

const roll = "[grid-area:1/1] flex items-center justify-center gap-2 transition-transform duration-300 ease-instrument motion-reduce:transition-none";

/**
 * The white pill's face (Button.tsx's flood, [data-flood] in globals.css) led by a play mark in place of the
 * arrow. On a phone the pill is as wide as its column and carries the running time after its label.
 */
function PlayFace({ time }: { time: string }) {
  const label = (
    <>
      {film.play}
      <span className="font-normal tabular-nums md:hidden">{time}</span>
    </>
  );
  return (
    <span
      data-button="secondary"
      data-flood="md"
      className="inline-flex h-[2.625rem] w-full items-center justify-center gap-2 rounded-pill border pl-1 pr-5 font-sans text-small font-medium whitespace-nowrap select-none active:translate-y-px group-active/card:translate-y-px motion-reduce:active:translate-y-0 motion-reduce:group-active/card:translate-y-0"
    >
      <span aria-hidden="true" className="pill-flood" />
      <span aria-hidden="true" className="grid size-[2.125rem] shrink-0 place-items-center rounded-pill text-(color:--pill-arrow)">
        <svg viewBox="0 0 16 16" className="ml-0.5 size-3.5" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M4 3v10l8.5-5z" />
        </svg>
      </span>
      <span className="[display:inline-grid] flex-auto overflow-hidden">
        <span className={`${roll} translate-y-[calc(var(--lit)_*_-100%)] motion-reduce:translate-y-0`}>{label}</span>
        <span aria-hidden="true" className={`${roll} translate-y-[calc((1_-_var(--lit))_*_100%)] text-(color:--pill-fg-on) motion-reduce:hidden`}>
          {label}
        </span>
      </span>
    </span>
  );
}

/**
 * Plays the hero's film clear of its veil, in a dialog over the page. The pill is a link to the film's own
 * file, which is what it does without script, and its target is the whole frame around it. The film loads
 * only when it is first asked for, takes the site's one playing slot (lib/video), so the hero's stops, and
 * hands it back when the dialog closes: by its button, Escape or a press on the night around the film.
 */
export function FilmPlayer({ seconds }: { seconds: number }) {
  const link = useRef<HTMLAnchorElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const leave = useRef<(() => void) | null>(null);
  const [asked, setAsked] = useState(false);
  const time = clock(seconds);

  // The still's one slow push starts when the frame arrives.
  useEffect(() => {
    const frame = link.current?.closest<HTMLElement>("[data-film-frame]");
    if (!frame) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        frame.dataset.seen = "";
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(frame);
    return () => io.disconnect();
  }, []);

  const closed = useCallback(() => {
    leave.current?.();
    leave.current = null;
  }, []);
  useEffect(() => closed, [closed]);

  const play = (e: MouseEvent) => {
    const box = dialog.current;
    const el = video.current;
    // A new tab or window still gets the film's file.
    if (!box || !el || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (box.open) return;
    flushSync(() => setAsked(true));
    const root = document.documentElement;
    const bar = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    // Where a scrollbar takes room, that room stays taken, so the page behind does not widen.
    if (bar) root.style.paddingRight = `${bar}px`;
    if (el.currentTime) el.currentTime = 0;
    box.showModal();
    const release = bindPlayback(el);
    leave.current = () => {
      release();
      root.style.overflow = "";
      root.style.paddingRight = "";
      link.current?.focus({ preventScroll: true });
    };
  };

  return (
    <>
      <div className="mt-7 flex items-center gap-4">
        <a ref={link} href={`/media/${film.videoId}.mp4`} onClick={play} className="group/card inline-flex rounded-pill after:absolute after:-inset-3 after:content-[''] max-md:w-full">
          <PlayFace time={time} />
        </a>
        <span className="text-small tabular-nums text-white/75 max-md:hidden">{time}</span>
      </div>
      <dialog
        ref={dialog}
        aria-label={film.title}
        onClose={closed}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        className={`on-film ${styles.dialog}`}
      >
        <div className={styles.screen}>
          <IconButton filled label={film.close} onClick={() => dialog.current?.close()} className="absolute right-0 bottom-full mb-3">
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
            </svg>
          </IconButton>
          <video ref={video} className="h-full w-full rounded-card bg-ink shadow-float" controls muted playsInline preload="none">
            {asked ? (
              <>
                <source src={`/media/${film.videoId}.webm`} type="video/webm" />
                <source src={`/media/${film.videoId}.mp4`} type="video/mp4" />
              </>
            ) : null}
          </video>
        </div>
      </dialog>
    </>
  );
}
