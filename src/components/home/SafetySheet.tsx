"use client";

import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import { SafetyDrawing } from "@/components/home/SafetyDrawing";
import { usePageVisible } from "@/components/home/useScenes";
import { Button } from "@/components/ui/Button";
import { safety } from "@/content/home";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/hooks";
import styles from "./SafetyPanel.module.css";

/** How long each point stays lit while the sheet walks through itself, and how long a pointer rests before it chooses. */
const STEP = 3200;
const INTENT = 110;

/**
 * The sheet's working part: the six points as a list, one open at a time, and the drawing that lights the part
 * each one is about. Left alone it walks through the six once and then rests on the last; a pointer over it or
 * focus inside it holds the walk, and choosing a point ends it. Without JavaScript every answer stands open and
 * the drawing is whole; under reduced motion a choice changes the light at once and nothing walks.
 */
export function SafetySheet({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const intent = useRef<number | undefined>(undefined);
  const reduce = usePrefersReducedMotion();
  const mouse = useMediaQuery("(hover: hover) and (min-width: 64rem)");
  const visible = usePageVisible();
  const [open, setOpen] = useState(0);
  const [near, setNear] = useState(false);
  const [held, setHeld] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => setNear(e[e.length - 1].isIntersecting), { threshold: 0.45 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const walking = mouse && !reduce && !done;
  useEffect(() => {
    if (!walking || !near || held || !visible) return;
    const t = window.setTimeout(() => {
      if (open === safety.points.length - 1) setDone(true);
      else setOpen(open + 1);
    }, STEP);
    return () => window.clearTimeout(t);
  }, [walking, near, held, visible, open]);
  useEffect(() => () => window.clearTimeout(intent.current), []);

  const choose = (i: number) => {
    window.clearTimeout(intent.current);
    setDone(true);
    setOpen(i);
  };
  const leaves = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false);
  };

  return (
    <div
      ref={ref}
      className={`on-dark on-accent ${styles.sheet}`}
      data-on={safety.points[open].id}
      data-live={near && visible ? "" : undefined}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={(e) => {
        window.clearTimeout(intent.current);
        if (e.pointerType === "mouse") setHeld(false);
      }}
      onFocus={() => setHeld(true)}
      onBlur={leaves}
    >
      <div aria-hidden="true" className={styles.grid} />
      <div className={styles.head}>{children}</div>
      <div className={styles.stage}>
        <SafetyDrawing onPick={choose} open={open} />
      </div>
      <ol className={styles.list}>
        {safety.points.map((p, i) => {
          const on = i === open;
          return (
            <li key={p.id} className={styles.point} data-open={on ? "" : undefined}>
              <h3 className="text-row font-display text-white">
                <button
                  type="button"
                  id={`safety-${p.id}`}
                  aria-expanded={on}
                  aria-controls={`safety-${p.id}-answer`}
                  className={styles.ask}
                  onClick={() => choose(i)}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse" || !mouse) return;
                    window.clearTimeout(intent.current);
                    intent.current = window.setTimeout(() => choose(i), INTENT);
                  }}
                  onPointerLeave={() => window.clearTimeout(intent.current)}
                >
                  <span aria-hidden="true" className={styles.num}>
                    {i + 1}
                  </span>
                  {p.title}
                </button>
              </h3>
              <div id={`safety-${p.id}-answer`} className={styles.fold}>
                <p>{p.answer}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <div className={styles.more}>
        <Button href={safety.link.href} variant="glass" arrow>
          {safety.link.label}
        </Button>
      </div>
    </div>
  );
}
