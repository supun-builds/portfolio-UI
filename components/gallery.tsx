"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { Reveal } from "./reveal";
import { ChevronLeftIcon, ChevronRightIcon, MaximizeIcon, XIcon } from "./icons";

interface Shot { id: string; url: string }

/**
 * "single" shows one screen with arrows and a counter on it.
 * "collage" shows one large screen with the others stacked beside it.
 * Both open the full image in a native dialog.
 */
export function Gallery({ images, title, layout = "single" }: { images: Shot[]; title: string; layout?: "single" | "collage" }) {
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const many = images.length > 1;
  const step = (n: number) => setActive((i) => (i + n + images.length) % images.length);
  const enlarge = (i: number) => { setActive(i); dialog.current?.showModal(); };

  const frame = (i: number) => (
    <button
      type="button"
      onClick={() => enlarge(i)}
      aria-label={`Enlarge screen ${i + 1} of ${title}`}
      className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-raise focus-visible:-outline-offset-2"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={images[i].url}
        src={images[i].url}
        alt={`${title}, screen ${i + 1}`}
        loading="lazy"
        className="settle size-full object-contain transition-transform duration-500 ease-settle group-hover/card:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
      />
      <span className={cn("absolute right-3 rounded-lg bg-crimson p-2 text-on-accent opacity-0 transition-opacity duration-300 ease-settle group-hover:opacity-100 group-focus-visible:opacity-100", layout === "single" ? "top-3" : "bottom-3")}>
        <MaximizeIcon />
      </span>
    </button>
  );

  const arrow = "btn w-11 px-0 text-xl hover:bg-raise";
  const control = "btn w-11 px-0 text-cream hover:bg-crimson hover:text-on-accent focus-visible:-outline-offset-2";

  return (
    <div>
      {layout === "collage" ? (
        <div className={cn("grid gap-3 md:gap-4", many && "lg:grid-cols-[1.6fr_1fr]")}>
          {frame(active)}
          {many && (
            <div className="grid grid-cols-3 gap-3 md:gap-4 lg:flex lg:flex-col">
              {images.map((img, i) => i !== active && (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show screen ${i + 1} of ${title}`}
                  className="relative aspect-[4/3] min-h-0 overflow-hidden rounded-xl border border-line bg-raise transition-colors duration-300 ease-settle hover:border-rose lg:aspect-auto lg:flex-1"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt="" loading="lazy" className="absolute inset-0 size-full object-contain p-2" />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="relative">
          <Reveal variant="uncover">{frame(active)}</Reveal>
          {many && (
            <div role="group" aria-label={`${title} screens`} className="absolute right-3 bottom-3 z-[2] flex items-center rounded-xl bg-night/90">
              <button type="button" onClick={() => step(-1)} aria-label={`Previous screen of ${title}`} className={control}><ChevronLeftIcon /></button>
              <p aria-live="polite" className="min-w-10 text-center font-mono text-xs text-cream">
                <span className="sr-only">Screen </span>{active + 1} / {images.length}
              </p>
              <button type="button" onClick={() => step(1)} aria-label={`Next screen of ${title}`} className={control}><ChevronRightIcon /></button>
            </div>
          )}
        </div>
      )}

      <dialog
        ref={dialog}
        aria-label={`${title} screens`}
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        onKeyDown={(e) => {
          if (!many) return;
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
        className="m-auto w-[min(72rem,calc(100vw-2rem))] max-w-none overflow-hidden card-frame text-cream"
      >
        <div className="flex items-center justify-between gap-4 p-2 pl-4">
          <p className="title-4 min-w-0 truncate">{title}, {active + 1} of {images.length}</p>
          <div className="flex shrink-0 gap-1">
            {many && (
              <>
                <button type="button" onClick={() => step(-1)} aria-label="Previous screen" className={arrow}><ChevronLeftIcon /></button>
                <button type="button" onClick={() => step(1)} aria-label="Next screen" className={arrow}><ChevronRightIcon /></button>
              </>
            )}
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className={arrow}><XIcon /></button>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[active].url} alt={`${title}, screen ${active + 1}`} loading="lazy" className="h-[50dvh] w-full md:h-[75dvh] bg-night object-contain" />
      </dialog>
    </div>
  );
}
