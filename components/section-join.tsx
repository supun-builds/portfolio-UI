"use client";

import { useEffect, useRef } from "react";

/**
 * dome: the section arrives as a wide curve that flattens. circle: it opens through a growing circle.
 * steps: it rises like stairs. lift: the section above lifts away and uncovers it.
 */
type Join = "dome" | "circle" | "steps" | "lift";

/** A join starts when its section enters the screen, and is over when the section's top is this far down it. */
const DONE_AT = 0.42;
const STEPS = 6;
/** How much of the scrolling an uncovered section holds back. 1 would look nailed to the screen. */
const HOLD = 0.6;
/** The sticky menu, in px, with a little air. */
const MENU = 80;

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** Moves one join. `t` goes from 0 (the section is about to enter) to 1 (over). `left` is the scrolling still to go, in px. */
function pose(kind: Join, el: HTMLElement, body: HTMLElement, t: number, left: number) {
  if (kind === "dome") el.style.transform = `scaleY(${(1 - t).toFixed(4)})`;
  else if (kind === "steps") {
    Array.from(el.children).forEach((step, i) => {
      (step as HTMLElement).style.transform = `scaleY(${(1 - clamp(t * 2.3 - i * 0.2)).toFixed(4)})`;
    });
  // Just large enough at the end to reach the corners of the part on the screen.
  } else if (kind === "circle") el.style.clipPath = body.style.clipPath = `circle(${(t * 68).toFixed(2)}vmax at 50% 14vh)`;
  else body.style.transform = `translateY(${(-left * HOLD).toFixed(1)}px)`;
}

/**
 * How a section takes over from the one above, tied to the scroll, both ways. Goes first in the section, before its content.
 * Nothing is hidden without script or with reduced motion, and the section itself never moves, so links to it stay right.
 */
export function SectionJoin({ kind }: { kind: Join }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const section = el?.parentElement;
    const body = el?.nextElementSibling as HTMLElement | null;
    if (!el || !section || !body) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, drawn = -1, off = false;

    const finish = () => {
      drawn = 1;
      delete section.dataset.joining;
      body.style.clipPath = body.style.transform = "";
    };
    const update = () => {
      frame = 0;
      const height = window.innerHeight, top = section.getBoundingClientRect().top;
      // Near the end of the page a section may never get as high as DONE_AT, so it is over wherever the scrolling ends.
      const last = top + window.scrollY - (document.documentElement.scrollHeight - height);
      const end = Math.max(kind === "lift" ? MENU : height * DONE_AT, last);
      // Taller than the screen: holding it back would keep its start out of sight.
      const tall = kind === "lift" && section.offsetHeight > height - MENU;
      const t = off || tall || reduce.matches || end >= height ? 1 : clamp((height - top) / (height - end));
      if (t === drawn) return;
      if (t === 1) return finish();
      drawn = t;
      section.dataset.joining = kind;
      pose(kind, el, body, t, Math.min(top, height) - end);
    };
    const queue = () => { frame ||= requestAnimationFrame(update); };
    // The browser scrolls to a focused field by where it is now, so it has to be in its final place first.
    const settle = (e: FocusEvent) => {
      if (kind !== "lift" || off) return;
      off = true;
      if (drawn === 1) return;
      finish();
      (e.target as Element).scrollIntoView({ block: "nearest" });
    };

    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    reduce.addEventListener("change", queue);
    section.addEventListener("focusin", settle);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      reduce.removeEventListener("change", queue);
      section.removeEventListener("focusin", settle);
      finish();
    };
  }, [kind]);

  return (
    <div ref={ref} aria-hidden="true" className={`join join-${kind}`}>
      {kind === "steps" && Array.from({ length: STEPS }, (_, i) => <span key={i} />)}
    </div>
  );
}
