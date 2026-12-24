"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import type { Certification } from "@/lib/api";
import { cn } from "@/lib/cn";
import { CardNumber } from "./card";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, ExternalIcon, PauseIcon, PlayIcon, XIcon } from "./icons";
import { CubeStop } from "./cube";
import { Reveal } from "./reveal";
import { SectionJoin } from "./section-join";
import { SectionTitle } from "./section-title";

/** Degrees between two cards. The circle's radius in globals.css is set to match. */
const STEP = 24;
/** Cards further round than this are off the screen, on their way behind the viewer. */
const EDGE = 76;
/** Enough cards to fill the curve from edge to edge; a shorter list is repeated. */
const MIN_CARDS = Math.ceil((EDGE * 2) / STEP) + 1;
const DEGREES_PER_SECOND = 5;
/** The first time it is seen, the circle spins in this fast and slows down to its normal speed. */
const SPIN_IN = 130;
/** How long the circle waits after the arrows are used before it drifts on. */
const REST_MS = 4000;
/** A touch that moves further than this turns the circle instead of opening a card. */
const DRAG_PX = 8;
/** The size a card grows to, compared with the one in the middle. */
const GROWN = 1.45;
/** How far the viewer stands behind the middle of the circle, in radii. Same as in globals.css. */
const BACK = 0.4;
/** The radius of the circle in card widths. Same as in globals.css. */
const RADIUS = 2.86;
/** Length of the whole opening animation, and how much faster it plays backwards. */
const OPEN_MS = 760;
const CLOSE_SPEED = 1.4;
const SETTLE = "cubic-bezier(0.22, 1, 0.36, 1)";
/** SETTLE mirrored: played backwards, it also slows down at the end. */
const SETTLE_BACK = "cubic-bezier(0.64, 0, 0.78, 0)";

const RAD = Math.PI / 180;
const showDate = (day: string) =>
  new Date(day).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Where a card sits, by its angle from the middle. Cards nearer the viewer already look larger, so they grow less. */
function place(angle: number): CSSProperties {
  if (Math.abs(angle) > EDGE) return { transform: "none", opacity: 0, pointerEvents: "none", zIndex: 0 };
  const size = (1 + BACK) / (BACK + Math.cos(angle * RAD));
  return {
    transform: `perspective(var(--eye)) translateZ(var(--radius)) rotateY(${(-angle).toFixed(3)}deg) translateZ(calc(var(--radius) * -1))`,
    opacity: 1,
    pointerEvents: "auto",
    zIndex: 1,
    "--grow": Math.max(GROWN / size, 1.08).toFixed(3),
  } as CSSProperties;
}

/** The shortest way round to an angle, from -half to half of the whole circle. */
const wrap = (angle: number, circle: number) => ((((angle + circle / 2) % circle) + circle) % circle) - circle / 2;

/**
 * Puts a copy of the card's picture over the large view, and works out the transform that lays it back on the card.
 * Returns nothing when there is no picture to move, or its card is not on the screen.
 */
function lift(from: HTMLImageElement, to: HTMLImageElement, angle: number, layer: HTMLElement) {
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  if (!from.naturalWidth || Math.abs(angle) > EDGE || a.right < 0 || a.left > window.innerWidth) return null;
  const copy = from.cloneNode() as HTMLImageElement;
  copy.loading = "eager";
  copy.className = "cert-fly";
  // Shaped like the picture area of a card, and large enough that the certificate in it ends exactly over the large one.
  const ratio = from.naturalWidth / from.naturalHeight, shape = 4 / 3;
  const pictureWidth = Math.min(b.width, b.height * ratio);
  const width = ratio > shape ? pictureWidth : (pictureWidth / ratio) * shape;
  const height = width / shape;
  Object.assign(copy.style, {
    width: `${width}px`, height: `${height}px`,
    left: `${b.left + (b.width - width) / 2}px`, top: `${b.top + (b.height - height) / 2}px`,
  });
  layer.append(copy);
  // The same place on the same circle as the card itself, so the two have exactly the same shape.
  const card = from.parentElement!;
  const grown = new DOMMatrix(getComputedStyle(card).transform).a;
  const larger = width / from.offsetWidth;
  const circle = (card.offsetWidth * larger * RADIUS) / grown;
  // Cards turn around their own middle, which is below the middle of the picture.
  copy.style.transformOrigin = `50% ${height / 2 + (card.offsetHeight / 2 - from.offsetTop - from.offsetHeight / 2) * larger}px`;
  const lay = (x: number, y: number, scale: number, turn: number, radius: number) =>
    `translate(${x}px, ${y}px) scale(${scale}) perspective(${circle * (1 + BACK)}px) translateZ(${radius}px) rotateY(${turn}deg) translateZ(${-radius}px)`;
  // Measured and corrected to land on the card.
  let x = 0, y = 0, scale = a.height / height;
  for (let i = 0; i < 3; i++) {
    copy.style.transform = lay(x, y, scale, -angle, circle);
    const now = copy.getBoundingClientRect();
    scale *= a.height / now.height;
    x += a.left + a.width / 2 - (now.left + now.width / 2);
    y += a.top + a.height / 2 - (now.top + now.height / 2);
  }
  return { copy, start: lay(x, y, scale, -angle, circle), end: lay(0, 0, 1, 0, 0) };
}

export function Certifications({ certifications }: { certifications: Certification[] }) {
  const count = certifications.length;
  const total = count ? count * Math.ceil(MIN_CARDS / count) : 0;
  const circle = total * STEP;

  const stage = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  /** The card that is open, and the opening or closing animation while it plays. */
  const view = useRef({ card: 0, closing: false, moving: [] as Animation[], tidy: () => {} });
  const [shown, setShown] = useState(0);
  const [paused, setPaused] = useState(false);
  // Read and changed on every frame, so it stays out of React state.
  const ring = useRef({
    offset: 0, speed: 0, goal: null as number | null, rest: 0,
    hover: false, focus: false, open: false, paused: false, reduced: false, spin: false,
    drag: null as null | { id: number; x: number; y: number; at: number; moved: boolean },
  });

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const r = ring.current;
    const cards = Array.from(el.children) as HTMLElement[];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0, drawn = 0;

    const draw = () => {
      drawn = r.offset;
      cards.forEach((card, i) => {
        const { "--grow": grow, ...style } = place(wrap(i * STEP - r.offset, circle)) as Record<string, string | number>;
        for (const [key, value] of Object.entries(style)) card.style[key as "opacity"] = String(value);
        if (grow) card.style.setProperty("--grow", String(grow));
      });
    };
    const tick = (now: number) => {
      const seconds = Math.min((now - last) / 1000, 0.1);
      last = now;
      r.reduced = motion.matches;
      if (r.goal !== null) {
        const left = r.goal - r.offset;
        r.offset += r.reduced ? left : left * (1 - Math.exp(-7 * seconds));
        if (Math.abs(r.goal - r.offset) < 0.05) { r.offset = r.goal; r.goal = null; r.speed = 0; }
      } else if (!r.drag?.moved) {
        const still = r.hover || r.focus || r.open || r.paused || r.reduced || now < r.rest;
        const target = still ? 0 : DEGREES_PER_SECOND;
        if (still || r.speed < target * 1.2) r.spin = false;
        r.speed += (target - r.speed) * (1 - Math.exp((r.spin ? -1.6 : -4) * seconds));
        if (still && Math.abs(r.speed) < 0.05) r.speed = 0;
        r.offset += r.speed * seconds;
      }
      if (r.offset !== drawn) draw();
      frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    });
    io.observe(el);
    const first = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      first.disconnect();
      if (r.goal !== null || r.drag) return;
      r.spin = true;
      r.speed = SPIN_IN;
    }, { threshold: 0.35 });
    first.observe(el);
    return () => { io.disconnect(); first.disconnect(); cancelAnimationFrame(frame); };
  }, [circle]);

  if (!count) return null;

  /** Hovering or tabbing to a card stops the circle and darkens the other cards. */
  const hold = (part: "hover" | "focus", on: boolean) => {
    const r = ring.current;
    r[part] = on;
    if (stage.current) stage.current.dataset.hold = String(r.hover || r.focus);
  };
  const turn = (cards: number) => {
    const r = ring.current;
    r.goal = Math.round((r.goal ?? r.offset) / STEP + cards) * STEP;
    r.rest = performance.now() + REST_MS;
  };
  /** Plays the opening animation, or the same one backwards. */
  const play = (closing: boolean) => {
    const v = view.current, r = ring.current, box = dialog.current, to = picture.current;
    if (!box || !to || !panel.current) return;
    v.closing = closing;
    // Asked to close while still opening, or the other way round: turn back from where it is now.
    if (v.moving.length) {
      v.moving.forEach((m) => { m.playbackRate = closing ? -CLOSE_SPEED : 1; });
      return;
    }
    const from = stage.current?.children[v.card]?.querySelector("img");
    const flight = !r.reduced && from ? lift(from, to, wrap(v.card * STEP - r.offset, circle), box) : null;
    const total = r.reduced ? 180 : OPEN_MS;
    const move = (el: Element, frames: Keyframe[], delay: number, duration: number) =>
      el.animate(frames, { delay, duration, endDelay: total - delay - duration, easing: closing ? SETTLE_BACK : SETTLE, fill: "both" });
    const fade = [{ opacity: 0 }, { opacity: 1 }];

    v.moving = [move(box.firstElementChild!, fade, 0, r.reduced ? 180 : 500)];
    if (r.reduced) v.moving.push(move(panel.current, fade, 0, 180));
    else {
      v.moving.push(move(panel.current, fade, flight ? 180 : 0, 380));
      panel.current.querySelectorAll("[data-line]").forEach((line, i) => {
        v.moving.push(move(line, [{ opacity: 0, transform: "translateY(1.25rem)" }, { opacity: 1, transform: "none" }], 260 + i * 70, 430));
      });
    }
    if (flight && from) {
      v.moving.push(move(flight.copy, [
        { transform: flight.start, backgroundColor: "#fff", borderRadius: "1.5rem" },
        { transform: flight.end, backgroundColor: "rgb(255 255 255 / 0)", borderRadius: "0" },
      ], 0, 650));
      from.style.opacity = to.style.opacity = "0"; // only the moving copy is seen
    }
    v.tidy = () => {
      v.tidy = () => {};
      v.moving.forEach((m) => m.cancel());
      v.moving = [];
      flight?.copy.remove();
      if (from) from.style.opacity = "";
      to.style.opacity = "";
    };
    if (closing) v.moving.forEach((m) => { m.currentTime = total; m.playbackRate = -CLOSE_SPEED; });
    v.moving[0].onfinish = () => {
      // Closed first, so the large view is never seen again without its animation.
      if (v.closing) box.close();
      v.tidy();
    };
  };
  const open = (card: number) => {
    view.current.tidy();
    view.current.card = card;
    ring.current.open = true;
    ring.current.speed = 0;
    flushSync(() => setShown(card % count));
    dialog.current?.showModal();
    play(false);
  };
  const endDrag = () => {
    const { drag } = ring.current;
    // Kept until the click that follows a swipe has passed.
    if (drag) setTimeout(() => { if (ring.current.drag === drag) ring.current.drag = null; });
  };

  const control = "btn w-11 px-0 text-lg text-cream hover:bg-crimson hover:text-on-accent";
  const cert = certifications[Math.min(shown, count - 1)];

  return (
    <section id="certificates">
      <SectionJoin kind="circle" />
      <div className="join-body section-space">
        <div className="shell">
          <SectionTitle title="My" accent="certificates">Open a card to see it in full.</SectionTitle>
        </div>
        <Reveal variant="grow">
          <ul
            ref={stage}
            className="certs"
            onScroll={(e) => { e.currentTarget.scrollLeft = 0; }}
            onPointerOver={(e) => { if (e.pointerType === "mouse") hold("hover", !!(e.target as Element).closest("button")); }}
            onPointerLeave={() => hold("hover", false)}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              const r = ring.current;
              r.goal = null;
              r.speed = 0;
              r.spin = false;
              r.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp, moved: false };
            }}
            onPointerMove={(e) => {
              const r = ring.current, d = r.drag;
              if (!d || d.id !== e.pointerId || e.buttons === 0) return;
              const dx = e.clientX - d.x;
              if (!d.moved) {
                if (Math.abs(dx) < DRAG_PX) return;
                d.moved = true;
                e.currentTarget.setPointerCapture(e.pointerId);
              }
              const card = (e.currentTarget.firstElementChild as HTMLElement).offsetWidth;
              const degrees = (-dx / card) * STEP * 0.85;
              const seconds = Math.max(e.timeStamp - d.at, 1) / 1000;
              r.offset += degrees;
              r.speed = Math.max(-120, Math.min(120, degrees / seconds));
              d.x = e.clientX;
              d.at = e.timeStamp;
            }}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            {Array.from({ length: total }, (_, i) => {
              const c = certifications[i % count];
              const copy = i >= count;
              return (
                // Copies only fill the circle, so keyboards and screen readers skip them.
                <li key={i} aria-hidden={copy || undefined} className="cert" style={place(wrap(i * STEP, circle))}>
                  <button
                    type="button"
                    tabIndex={copy ? -1 : undefined}
                    className="card card-small card-frame cert-card"
                    // Keeps mouse focus off the card, or the circle would stay stopped after the large view closes.
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => { if (!ring.current.drag?.moved) open(i); }}
                    onFocus={(e) => {
                      if (!e.currentTarget.matches(":focus-visible")) return;
                      const r = ring.current;
                      r.goal = r.offset + wrap(i * STEP - r.offset, circle);
                      hold("focus", true);
                    }}
                    onBlur={() => hold("focus", false)}
                  >
                    <CardNumber n={(i % count) + 1} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.imageUrl} alt="" loading="lazy" draggable={false} className="aspect-[4/3] w-full rounded-xl bg-white object-contain" />
                    <span className="cert-text">
                      {c.issuedDate && <span className="label flex items-center gap-2 text-gold"><CalendarIcon className="text-sm" /> {showDate(c.issuedDate)}</span>}
                      <span className="card-title line-clamp-3 text-lg leading-[1.375rem] break-words">{c.name}</span>
                    </span>
                    <span className="card-foot h-10">View certificate <ExternalIcon className="text-sm text-rose" /></span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Reveal>
        <div role="group" aria-label="Turn the certificates" className="relative mt-6 flex justify-center gap-1">
          <CubeStop className="absolute top-0 right-3 h-11 w-10 lg:right-auto lg:left-1/4" />
          <button type="button" onClick={() => turn(-1)} aria-label="Previous certificate" className={control}><ChevronLeftIcon /></button>
          <button
            type="button"
            onClick={() => { ring.current.paused = !paused; setPaused(!paused); }}
            aria-label={paused ? "Start turning" : "Stop turning"}
            className={cn(control, "motion-reduce:hidden")}
          >
            {paused ? <PlayIcon /> : <PauseIcon />}
          </button>
          <button type="button" onClick={() => turn(1)} aria-label="Next certificate" className={control}><ChevronRightIcon /></button>
        </div>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby="cert-name"
        onCancel={(e) => { e.preventDefault(); play(true); }}
        onClose={() => { view.current.tidy(); ring.current.open = false; }}
        // Not while it opens, so the second half of a double click does not close it.
        onClick={(e) => { if (!panel.current?.contains(e.target as Node) && !view.current.moving.length) play(true); }}
        className="cert-view m-auto w-[min(64rem,calc(100vw-2rem))] max-w-none text-cream"
      >
        <div className="cert-shade" />
        <div ref={panel} className="relative max-h-[calc(100dvh-2rem)] overflow-x-hidden overflow-y-auto card-frame">
          <div className="flex items-start justify-between gap-4 p-2 pl-4 md:pl-6">
            <div className="min-w-0 py-2">
              {cert.issuedDate && <p data-line className="label mb-1 text-gold">Issued {showDate(cert.issuedDate)}</p>}
              <h3 data-line id="cert-name" className="card-title break-words">{cert.name}</h3>
            </div>
            <button type="button" onClick={() => play(true)} aria-label="Close" className="btn w-11 shrink-0 px-0 text-xl hover:bg-raise focus-visible:-outline-offset-2"><XIcon /></button>
          </div>
          <div className="bg-night">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={picture} key={cert.id} src={cert.imageUrl} alt={`${cert.name} certificate`} loading="lazy" className="block h-[45dvh] w-full object-contain md:h-[62dvh]" />
          </div>
          <p data-line className="body-3 p-4 break-words whitespace-pre-line text-mute md:p-6">{cert.description}</p>
        </div>
      </dialog>
    </section>
  );
}
