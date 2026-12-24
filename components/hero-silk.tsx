"use client";

import { useEffect, useRef } from "react";
import { onThemeChange } from "@/lib/theme";

type Shade = "deep" | "mid" | "edge" | "warm";
type Colours = Record<Shade, string> & { strength: number };

interface Ribbon {
  /** Height of the middle line, as a share of the canvas. */
  y: number;
  /** How far it bends up and down, and how wide it opens, as shares of the canvas height. */
  bend: number;
  width: number;
  /** Bends across the canvas, drift speed and starting point, so no two ribbons move together. */
  waves: number;
  speed: number;
  phase: number;
  /** Body and edge colours, by their name in globals.css, with the strength of the body. */
  body: Shade;
  edge: Shade;
  alpha: number;
}

/** Few and faint on purpose: the name and the portrait should stand out, not the background. */
const RIBBONS: Ribbon[] = [
  { y: 0.36, bend: 0.14, width: 0.28, waves: 1.1, speed: 0.16, phase: 0.4, body: "deep", edge: "mid", alpha: 0.26 },
  { y: 0.5, bend: 0.17, width: 0.2, waves: 1.5, speed: -0.15, phase: 2.1, body: "mid", edge: "edge", alpha: 0.13 },
  { y: 0.6, bend: 0.13, width: 0.12, waves: 1.3, speed: 0.22, phase: 1.3, body: "mid", edge: "warm", alpha: 0.12 },
];

/** The motion is slow, so 30 frames a second look the same as 60 and cost half. */
const FRAME_MS = 1000 / 30;
/** On a weak device the ribbons are redrawn half as often, then a quarter as often, but they never stop. */
const SLOWEST_MS = FRAME_MS * 4;
/**
 * Time lost to frames slower than 30 a second adds up, and good frames win it back. At the limit the ribbons are
 * redrawn less often, so scrolling is smooth. Phones in low power mode run at exactly 30 (33 ms), so they stay under it.
 * One frame counts for at most LONG_MS, so a short hiccup while loading does not count as a weak device.
 */
const OK_MS = 35, LONG_MS = 45, SLOW_LIMIT = 400;

/** The silk colours of the theme in use. */
function readColours(): Colours {
  const style = getComputedStyle(document.documentElement);
  const read = (name: string) => style.getPropertyValue(`--silk-${name}`).trim();
  return { deep: read("deep"), mid: read("mid"), edge: read("edge"), warm: read("warm"), strength: Number(read("strength")) || 1 };
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, colours: Colours) {
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = "lighter";
  // Narrow screens show a calmer stretch of the same ribbons instead of squeezing them all in.
  const narrow = Math.min(1, Math.max(0.45, w / 1100));
  // Fewer ribbons overlap there, so each one is brighter.
  const glow = (1 + 0.9 * (1 - narrow)) * colours.strength;
  const threads = Math.round(14 * narrow), points = Math.round(48 * narrow);
  for (const r of RIBBONS) {
    const middle: number[] = [], open: number[] = [];
    for (let i = 0; i <= points; i++) {
      const u = (i / points) * r.waves * narrow * Math.PI * 2;
      const drift = t * r.speed;
      middle.push(h * (r.y + r.bend * (0.65 * Math.sin(u + drift * 2 + r.phase) + 0.35 * Math.sin(u * 0.53 - drift * 1.3 + r.phase * 2))));
      // Passing through zero is what makes the ribbon look twisted.
      open.push(h * r.width * Math.sin(u * 0.6 + drift * 1.7 + r.phase * 1.4));
    }
    const across = (color: string, alpha: number) => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, `rgb(${color} / ${alpha * 0.45})`);
      g.addColorStop(0.25, `rgb(${color} / ${alpha})`);
      g.addColorStop(0.75, `rgb(${color} / ${alpha})`);
      g.addColorStop(1, `rgb(${color} / ${alpha * 0.45})`);
      return g;
    };
    const body = across(colours[r.body], r.alpha * glow), thread = across(colours[r.edge], r.alpha * 0.55 * glow), edge = across(colours[r.edge], 0.4 * glow);
    const x = (i: number) => (i / points) * w;

    ctx.beginPath();
    for (let i = 0; i <= points; i++) ctx.lineTo(x(i), middle[i] - open[i] / 2);
    for (let i = points; i >= 0; i--) ctx.lineTo(x(i), middle[i] + open[i] / 2);
    ctx.fillStyle = body;
    ctx.fill();

    for (let s = 0; s <= threads; s++) {
      const side = s / threads - 0.5;
      ctx.beginPath();
      for (let i = 0; i <= points; i++) ctx.lineTo(x(i), middle[i] + open[i] * side);
      const outer = s === 0 || s === threads;
      ctx.strokeStyle = outer ? edge : thread;
      ctx.lineWidth = outer ? 1.5 : 1;
      ctx.stroke();
    }
  }
}

/** Ribbons that bend and drift behind the portrait. Decoration only: the hero is complete without it. */
export function HeroSilk() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0, h = 0, frame = 0, before = 0, last = 0, time = 8, slow = 0, pace = FRAME_MS, visible = false, colours = readColours();

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      slow = Math.max(0, slow + Math.min(now - before, LONG_MS) - OK_MS);
      before = now;
      if (slow > SLOW_LIMIT && pace < SLOWEST_MS) {
        pace *= 2;
        slow = 0;
      }
      const passed = now - last;
      if (passed < pace - 4) return;
      last = now;
      time += Math.min(passed, 200) / 1000; // after a pause, carry on instead of jumping
      draw(ctx, w, h, time, colours);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (visible && !reduce.matches) frame = requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(() => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5); // soft shapes do not need full phone resolution
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      draw(ctx, w, h, time, colours);
    });
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      slow = 0; // a slow page load should not hold it back for the whole visit
      pace = FRAME_MS;
      update();
    });

    // Drawn again at once, so it changes together with the page, also when it is not moving.
    const stopTheme = onThemeChange(() => {
      colours = readColours();
      draw(ctx, w, h, time, colours);
    });

    resize.observe(canvas);
    view.observe(canvas);
    reduce.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      stopTheme();
      resize.disconnect();
      view.disconnect();
      reduce.removeEventListener("change", update);
    };
  }, []);

  return <canvas ref={ref} className="hero-silk" />;
}
