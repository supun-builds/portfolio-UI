"use client";

import { useEffect, useRef } from "react";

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
  /** Body and edge colours, as "r g b", with the strength of the body. */
  body: string;
  edge: string;
  alpha: number;
}

const CRIMSON = "209 31 66", ROSE = "255 84 112", GOLD = "217 176 97", DEEP = "120 14 40";

const RIBBONS: Ribbon[] = [
  { y: 0.3, bend: 0.13, width: 0.34, waves: 1.1, speed: 0.16, phase: 0.4, body: DEEP, edge: CRIMSON, alpha: 0.3 },
  { y: 0.52, bend: 0.16, width: 0.3, waves: 1.4, speed: -0.13, phase: 2.1, body: DEEP, edge: ROSE, alpha: 0.3 },
  { y: 0.4, bend: 0.18, width: 0.24, waves: 1.7, speed: 0.2, phase: 4.2, body: CRIMSON, edge: ROSE, alpha: 0.2 },
  { y: 0.62, bend: 0.12, width: 0.2, waves: 1.3, speed: 0.24, phase: 1.3, body: CRIMSON, edge: GOLD, alpha: 0.16 },
  { y: 0.46, bend: 0.2, width: 0.12, waves: 2, speed: -0.27, phase: 5.3, body: ROSE, edge: GOLD, alpha: 0.13 },
];

/** The motion is slow, so 30 frames a second look the same as 60 and cost half. */
const FRAME_MS = 1000 / 30;
/** Slow frames count up and good ones count down. At the limit the picture stays still, so scrolling is smooth. */
const SLOW_MS = 60, SLOW_LIMIT = 90;

function draw(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = "lighter";
  // Narrow screens show a calmer stretch of the same ribbons instead of squeezing them all in.
  const narrow = Math.min(1, Math.max(0.45, w / 1100));
  ctx.globalAlpha = 0.6 + 0.4 * narrow;
  const threads = Math.round(22 * narrow), points = Math.round(48 * narrow);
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
    const body = across(r.body, r.alpha), thread = across(r.edge, r.alpha * 0.55), edge = across(r.edge, 0.5 * narrow);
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
    let w = 0, h = 0, frame = 0, last = 0, time = 8, slow = 0, visible = false;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const passed = now - last;
      if (passed < FRAME_MS - 4) return;
      last = now;
      slow = Math.max(0, slow + (passed > SLOW_MS ? 1 : -1));
      if (slow > SLOW_LIMIT) return cancelAnimationFrame(frame);
      time += Math.min(passed, 100) / 1000; // after a pause, carry on instead of jumping
      draw(ctx, w, h, time);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (visible && !reduce.matches && slow <= SLOW_LIMIT) frame = requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(() => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5); // soft shapes do not need full phone resolution
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      draw(ctx, w, h, time);
    });
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      slow = 0; // a slow page load should not switch it off for the whole visit
      update();
    });

    resize.observe(canvas);
    view.observe(canvas);
    reduce.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      reduce.removeEventListener("change", update);
    };
  }, []);

  return <canvas ref={ref} className="hero-silk" />;
}
