"use client";

import { useRef } from "react";
import { cn } from "@/lib/cn";

/** The most a card leans towards the mouse, in degrees. */
const LEAN = 2.5;

/** The framed card used all over the page. With `tilt` it leans a little towards the mouse (never on touch or with reduced motion). */
export function Card({ tilt = false, className, children }: { tilt?: boolean; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const lean = (x: number, y: number) => {
    ref.current?.style.setProperty("--lean-x", `${(-y * LEAN).toFixed(2)}deg`);
    ref.current?.style.setProperty("--lean-y", `${(x * LEAN).toFixed(2)}deg`);
  };
  return (
    <article
      ref={ref}
      className={cn("card", tilt && "card-tilt", className)}
      onPointerMove={tilt ? (e) => {
        // The large picture view sits inside the card in the document, but not on the screen.
        if (e.pointerType !== "mouse" || (e.target as Element).closest("dialog")) return;
        const box = e.currentTarget.getBoundingClientRect();
        lean((e.clientX - box.left) / box.width - 0.5, (e.clientY - box.top) / box.height - 0.5);
      } : undefined}
      onPointerLeave={tilt ? () => lean(0, 0) : undefined}
    >
      {children}
    </article>
  );
}

/** "01" and a fine line. Only decoration, so screen readers skip it. */
export function CardNumber({ n }: { n: number }) {
  return <span aria-hidden="true" className="card-number">{String(n).padStart(2, "0")}</span>;
}

/** Small upright text along the right side of a large card, on wide screens. */
export function CardSide({ children }: { children: React.ReactNode }) {
  return <p aria-hidden="true" className="card-side">{children}</p>;
}
