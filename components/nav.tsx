"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { ThemeButton } from "./theme-button";

export interface NavLink { label: string; id: string }

export function Nav({ name, links }: { name: string; links: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) setCurrent(e.target.id);
        else setCurrent((c) => (c === e.target.id ? "" : c));
      }),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    document.querySelectorAll("section[id]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const wide = window.matchMedia("(min-width: 48rem)");
    const onWide = () => { if (wide.matches) setOpen(false); };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const bar = "absolute left-3.5 h-0.5 w-4 bg-cream transition-transform duration-500 ease-settle";

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-night/85 backdrop-blur-md">
        <div className="shell flex h-16 items-center justify-between gap-3 md:gap-6">
          <a href="#top" onClick={() => setOpen(false)} className="font-accent text-2xl font-semibold">{name}</a>
          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {links.map(({ label, id }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={current === id ? "location" : undefined}
                className={cn(
                  "title-4 px-3 py-2 transition-colors duration-300 ease-settle",
                  current === id ? "text-rose" : "text-mute hover:text-cream"
                )}
              >
                {label}
              </a>
            ))}
            <ThemeButton className="mx-3" />
            <a href="#connect" className="btn btn-secondary">Contact me</a>
          </nav>
          <ThemeButton className="mr-1 ml-auto md:hidden" />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="relative -mr-3 size-11 md:hidden"
          >
            <span className={cn(bar, "top-[18px]", open && "translate-y-[3px] rotate-45")} />
            <span className={cn(bar, "top-6", open && "-translate-y-[3px] -rotate-45")} />
          </button>
        </div>
      </header>

      <div
        id="mobile-menu"
        inert={!open}
        className={cn(
          "fixed inset-0 z-30 flex flex-col justify-center bg-night/95 px-5 backdrop-blur-xl transition-opacity duration-500 ease-settle md:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-6">
          {[...links, { label: "Contact me", id: "connect" }].map(({ label, id }, i) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => setOpen(false)}
              style={{ transitionDelay: open ? `${i * 60}ms` : "0ms" }}
              className={cn(
                "heading-3 transition duration-500 ease-settle motion-reduce:translate-y-0",
                open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
              )}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}
