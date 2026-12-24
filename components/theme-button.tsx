"use client";

import { useEffect, useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { getTheme, onThemeChange, paintBar, saveTheme, type Theme } from "@/lib/theme";

const SPREAD_MS = 700;

/** Switches between the two themes. The new colours spread out in a circle from the button, where the browser can do that. */
export function ThemeButton({ className }: { className?: string }) {
  const theme = useSyncExternalStore<Theme>(onThemeChange, getTheme, () => "crimson");
  const next: Theme = theme === "teal" ? "crimson" : "teal";

  useEffect(paintBar, []);

  const change = (button: HTMLElement) => {
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return saveTheme(next);
    const box = button.getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    const far = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    document.startViewTransition(() => saveTheme(next)).ready.then(
      () => document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
        { duration: SPREAD_MS, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" }
      ),
      () => {} // skipped, for example by a second click: the colours have changed all the same
    );
  };

  return (
    <button
      type="button"
      data-theme-button
      onClick={(e) => change(e.currentTarget)}
      aria-label={`Switch to the ${next} colours`}
      title={`Switch to the ${next} colours`}
      className={cn("btn btn-secondary w-11 rounded-full px-0", className)}
    >
      <span aria-hidden="true" className="theme-disc" />
    </button>
  );
}
