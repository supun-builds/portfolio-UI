"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/cn";

/** Rough widths in em: one capital, and the star with its gaps. Only used to decide how often to repeat the list. */
const LETTER = 0.48, GAP = 2.4;
/** One copy of the text must be wider than the widest band, or the loop would show a hole. */
const MIN_WIDTH = 130;
const EM_PER_SECOND = 2;

function Ribbon({ words, className }: { words: string[]; className: string }) {
  const width = words.reduce((sum, w) => sum + w.length * LETTER + GAP, 0);
  const repeat = Math.ceil(MIN_WIDTH / width);
  const copy = Array.from({ length: repeat }, () => words).flat();
  return (
    <div className={cn("ribbon", className)}>
      {/* Two equal copies: moving by exactly one of them ends where it began. */}
      <div className="ribbon-track" style={{ animationDuration: `${Math.round((width * repeat) / EM_PER_SECOND)}s` } as CSSProperties}>
        {[0, 1].map((c) => (
          <div key={c} className="ribbon-copy">
            {copy.map((w, i) => <span key={i} className="ribbon-word">{w}</span>)}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Two crossing bands of scrolling names. Hidden from screen readers, because the Tools section lists the same names. */
export function Ribbons({ words }: { words: string[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => { el.dataset.paused = String(!entry.isIntersecting); });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!words.length) return null;
  const half = Math.floor(words.length / 2);
  return (
    <div ref={ref} aria-hidden="true" className="ribbons">
      {/* Starts halfway through the list, so the two bands do not show the same name together. */}
      <Ribbon words={[...words.slice(half), ...words.slice(0, half)]} className="ribbon-back" />
      <Ribbon words={words} className="ribbon-front" />
    </div>
  );
}
