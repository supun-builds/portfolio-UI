"use client";

import { useEffect, useRef } from "react";

/**
 * Publishes how far the hero has been scrolled as --scroll (in px). Each .hero-layer moves by its own share of it.
 * On screens shorter than the hero, counting starts once its bottom edge is visible, so nothing is covered unread.
 */
export function HeroMotion({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const end = el.offsetTop + el.offsetHeight;
      const scrolled = window.scrollY - Math.max(0, end - window.innerHeight);
      const value = reduce.matches ? 0 : Math.min(el.offsetHeight, Math.max(0, scrolled));
      el.style.setProperty("--scroll", `${Math.round(value)}px`);
      el.dataset.paused = String(window.scrollY > end); // no looping animation while out of view
    };
    const queue = () => { frame ||= requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    reduce.addEventListener("change", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      reduce.removeEventListener("change", queue);
    };
  }, []);

  return <section id="top" ref={ref} className={className}>{children}</section>;
}
