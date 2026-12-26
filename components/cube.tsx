"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { paintOn, placeAt, poseAt, SIDES, type Stop } from "@/lib/cube-path";

/** The cube stands on a corner's edge at rest, so three sides can be seen. */
const YAW_AT_REST = 45;
/** How quickly it catches up with the scroll. Higher is tighter. */
const FOLLOW = 11;

/** In a lane the cube grows to this share of the free width, and to this many times its size at most. */
const ROOM = 0.42;
const LARGEST = 1.6;
/** In a lane it sways once in about this many times its size. */
const SWAY = 3.4;

/** Where the cube is on the screen now, in px and degrees. */
let place: { x: number; y: number; size: number; tilt: number; yaw: number } | null = null;
/** For the loading screen, whose cube flies there. Null while there is no cube on the page. */
export const cubeOnPage = () => place;

type Way = "point" | "enter" | "straight" | "lane" | "rest";

/**
 * Marks a place where the cube has room. point: through its middle. enter: the same, but already in line when the section starts.
 * straight: down its middle. lane: down it, larger and swaying. rest: where it stops. Place it in the free space; hidden ones are skipped, so phones and computers can have their own.
 */
export function CubeStop({ way = "point", className }: { way?: Way; className?: string }) {
  return <span aria-hidden="true" data-cube={way} className={cn("pointer-events-none", className)} />;
}

/** Free space beside cards, where the cube rolls down and leaves a dashed trail. Put it right after the text that stays above it. */
export function CubeLane({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" data-cube="lane" className={cn("pointer-events-none", className)}>
      <svg className="cube-trail"><path fill="none" /></svg>
    </div>
  );
}

/** Page position without transforms, so entrances and parallax do not disturb the path. */
function boxOf(el: HTMLElement) {
  let x = 0, y = 0;
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop; }
  return { x, y, width: el.offsetWidth, height: el.offsetHeight };
}

function findStops(size: number): Stop[] {
  const stops: Stop[] = [];
  document.querySelectorAll<HTMLElement>("[data-cube]").forEach((el) => {
    if (!el.getClientRects().length) return;
    const b = boxOf(el), way = el.dataset.cube as Way;
    const scale = way === "lane" ? Math.min(LARGEST, Math.max(1, (b.width * ROOM) / size)) : 1;
    const at = (across: number, down: number) => stops.push({ x: b.x + b.width * across, y: b.y + b.height * down, scale });
    if (way === "straight") { at(0.5, 0); at(0.5, 1); }
    else if (way === "lane") {
      const sways = Math.max(1, Math.round(b.height / (size * SWAY)));
      for (let i = 0; i <= sways; i++) at(i % 2 ? 0.68 : 0.36, i / sways);
    }
    else if (way === "enter") { at(0.5, -1.3); at(0.5, 0.5); }
    else at(0.5, 0.5);
  });
  // From top to bottom, each lower than the one before.
  return stops.sort((a, b) => a.y - b.y).filter((s, i) => !i || s.y > stops[i - 1].y);
}

/** The six sides. `turn` is how it already stands before the script takes over. */
export function CubeSides({ turn }: { turn?: number }) {
  return (
    <div className="cube-body" style={turn === undefined ? undefined : { transform: `rotateX(-28deg) rotateY(${turn}deg)` }}>
      {SIDES.map((side, i) => (
        <div
          key={i}
          className="cube-side"
          style={{ transform: `rotateY(${side[1]}deg) rotateX(${side[0]}deg) translateZ(calc(var(--cube) / 2))`, ...(turn === undefined ? null : paintOn(side, 0, turn, false)) } as CSSProperties}
        />
      ))}
    </div>
  );
}

/**
 * A cube that rolls down the page with the scroll, from the first stop to the last. It lies above the shades of the sections
 * and below their content, and is fixed to the screen, so it never trembles while the page moves. With reduced motion it
 * only stands at the last stop.
 */
export function Cube() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const body = el.querySelector<HTMLElement>(".cube-body")!;
    const floor = el.querySelector<HTMLElement>(".cube-floor")!;
    const sides = Array.from(body.children) as HTMLElement[];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stops: Stop[] = [], size = 0, scrollable = 1, frame = 0, last = 0;
    let now: ReturnType<typeof poseAt> | null = null;
    const painted: string[] = [];
    let trails: { svg: SVGSVGElement; above: Element | null }[] = [];

    /** Draws the path of the cube into each lane, once, in the lane's own pixels. */
    const drawTrails = () => {
      trails = Array.from(document.querySelectorAll<SVGSVGElement>(".cube-trail")).filter((svg) => svg.getClientRects().length).map((svg) => {
        const lane = svg.parentElement!, b = boxOf(lane), points: string[] = [];
        for (let y = 0; y <= b.height; y += 8) points.push(`${(placeAt(stops, b.y + y).x - b.x).toFixed(1)} ${y}`);
        svg.firstElementChild!.setAttribute("d", `M${points.join("L")}`);
        return { svg, above: lane.previousElementSibling };
      });
    };
    /** Shows only the part between the text above and the cube, fading out upwards. */
    const showTrails = (pose: ReturnType<typeof poseAt>) => trails.forEach(({ svg, above }) => {
      const top = svg.getBoundingClientRect().top;
      const end = pose.top - top - size * pose.scale * 0.85;
      const start = Math.max(0, (above?.getBoundingClientRect().bottom ?? 0) - top + 12);
      const mask = end > start ? `linear-gradient(transparent ${start.toFixed(0)}px, #000 ${Math.min(end, start + 90).toFixed(0)}px, #000 ${end.toFixed(0)}px, transparent ${end.toFixed(0)}px)` : "linear-gradient(transparent, transparent)";
      svg.style.setProperty("-webkit-mask-image", mask);
      svg.style.setProperty("mask-image", mask);
    });

    const draw = (pose: ReturnType<typeof poseAt>, share: number) => {
      const yaw = pose.yaw + YAW_AT_REST;
      el.style.transform = `translate3d(${(pose.x - size / 2).toFixed(2)}px, ${(pose.top - size / 2).toFixed(2)}px, 0) scale(${pose.scale.toFixed(3)})`;
      body.style.transform = `rotateX(${(pose.roll - 28).toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg)`;
      sides.forEach((side, i) => {
        const paint = paintOn(SIDES[i], pose.roll, yaw, size < 64);
        const key = paint && Object.values(paint).join();
        if (!paint || key === painted[i]) return;
        painted[i] = key!;
        Object.entries(paint).forEach(([name, value]) => side.style.setProperty(name, value));
      });
      place = { x: pose.x, y: pose.top, size: size * pose.scale, tilt: pose.roll - 28, yaw };
      showTrails(pose);
      // Light on the floor, strongest where it stands: at the start and at the end.
      const away = Math.min(share, 1 - share) * scrollable;
      floor.style.opacity = Math.max(0.35, 1 - away / 260).toFixed(3);
    };
    const share = () => (reduce.matches ? 1 : Math.min(1, Math.max(0, window.scrollY / scrollable)));
    const tick = (time: number) => {
      const target = poseAt(stops, share(), scrollable, size);
      const part = now ? 1 - Math.exp((-FOLLOW * Math.min(time - last, 100)) / 1000) : 1;
      last = time;
      const from = now ?? target;
      now = {
        x: from.x + (target.x - from.x) * part, top: from.top + (target.top - from.top) * part,
        scale: from.scale + (target.scale - from.scale) * part,
        roll: from.roll + (target.roll - from.roll) * part, yaw: from.yaw + (target.yaw - from.yaw) * part,
      };
      const there = Math.abs(target.x - now.x) + Math.abs(target.top - now.top) + Math.abs(target.roll - now.roll) < 0.1;
      if (there) now = target;
      draw(now, share());
      frame = there ? 0 : requestAnimationFrame(tick);
    };
    const move = () => {
      if (frame || stops.length < 2 || (reduce.matches && now)) return;
      last = performance.now() - 16;
      frame = requestAnimationFrame(tick);
    };
    const measure = () => {
      size = el.offsetWidth;
      stops = findStops(size);
      scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      el.dataset.on = String(stops.length > 1);
      if (stops.length < 2) {
        place = null;
        return;
      }
      drawTrails();
      if (reduce.matches) {
        // Part of the page instead of the screen, at the last stop.
        const end = stops[stops.length - 1];
        el.style.position = "absolute";
        now = { x: end.x, top: end.y - boxOf(el.parentElement!).y, scale: 1, roll: 0, yaw: 0 };
        draw(now, 1);
        return;
      }
      el.style.position = "";
      move();
    };
    const restart = () => { cancelAnimationFrame(frame); frame = 0; now = null; measure(); };

    // The page grows when a list is opened or pictures arrive, and the path has to follow.
    const sizes = new ResizeObserver(measure);
    sizes.observe(document.body);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", move, { passive: true });
    reduce.addEventListener("change", restart);
    return () => {
      cancelAnimationFrame(frame);
      place = null;
      sizes.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", move);
      reduce.removeEventListener("change", restart);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="cube">
      <div className="cube-floor" />
      <CubeSides />
    </div>
  );
}
