"use client";

import { useEffect, useRef } from "react";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /**
   * rise: lifts and fades in. heading: slides up out of a clipped line. uncover: a crimson panel draws back (uncover-side: sideways).
   * stand: tips up from lying on its back. from-left, from-right: swings in like a door. slide: comes in from the right.
   * grow: grows into place. flip: folds down into view. glide: a long, slow rise.
   */
  variant?: "rise" | "heading" | "uncover" | "uncover-side" | "stand" | "from-left" | "from-right" | "slide" | "grow" | "flip" | "glide";
  /** Position in a group. Later items start slightly after earlier ones. */
  order?: number;
}

const STEP_MS = 90;

/** Plays once, the first time it scrolls into view. The waiting state is only set by script, so content is never lost without it. */
export function Reveal({ children, className, variant = "rise", order = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.state = "wait";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.state = "in";
        io.disconnect();
      },
      // The tall top margin counts anything already scrolled past, so a fast jump never leaves blanks behind.
      { rootMargin: "100000px 0px -10% 0px" }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.state;
    };
  }, []);

  return (
    <div ref={ref} data-reveal={variant} className={className} style={{ "--delay": `${order * STEP_MS}ms` } as React.CSSProperties}>
      {children}
    </div>
  );
}
