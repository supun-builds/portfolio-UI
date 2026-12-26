"use client";

import { useEffect, useRef } from "react";

const PINK = "255 40 150", BLUE = "30 160 255";
const ROWS = 15;

/** One sheet of dots that twists like a ribbon, from the edge of the screen inwards. `side` is 1 for the left one and -1 for the right one. */
function drawSheet(ctx: CanvasRenderingContext2D, w: number, h: number, time: number, side: 1 | -1) {
  const reach = Math.max(w * 0.3, Math.min(w * 0.45, 260)), columns = Math.round(reach / 9), color = side === 1 ? PINK : BLUE;
  const x = (u: number) => (side === 1 ? u * reach : w - u * reach);
  // Beside the words on computers, below them on phones.
  const size = Math.min(h, w * 0.62), base = w < h ? 0.84 : 0.58;
  const y = (u: number, v: number) => {
    const middle = h * base + size * 0.05 * Math.sin(u * 4.2 + time * 0.7 + side), open = size * 0.12 * Math.sin(1.9 - u * 3.4 + 0.35 * Math.sin(time * 0.5 + side));
    return middle + open * v + size * 0.012 * Math.sin(u * 11 + v * 4 + time * 1.4);
  };
  const dot = Math.max(1.2, Math.min(2.2, w / 900));
  for (let i = 0; i <= columns; i++) {
    const u = i / columns, fade = (1 - u) ** 0.8;
    for (let k = 0; k <= ROWS; k++) {
      const v = (k / ROWS) * 2 - 1;
      ctx.fillStyle = `rgb(${color} / ${(fade * (0.4 + 0.5 * Math.abs(v))).toFixed(2)})`;
      ctx.fillRect(x(u), y(u, v), dot, dot);
    }
  }
  // Both edges glow: a wide faint line under a thin bright one.
  for (const v of [-1, 1]) {
    ctx.beginPath();
    for (let i = 0; i <= columns; i++) ctx.lineTo(x(i / columns), y(i / columns, v));
    const line = ctx.createLinearGradient(x(0), 0, x(1), 0);
    line.addColorStop(0, `rgb(${color} / 0.9)`);
    line.addColorStop(1, `rgb(${color} / 0)`);
    ctx.strokeStyle = line;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = dot * 5;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.lineWidth = dot;
    ctx.stroke();
  }
}

/** The moving waves at both sides of the loading screen. With reduced motion they stand still. */
export function LoaderWaves() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !canvas.clientWidth) return; // not shown on this visit
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, frame = 0;
    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      drawSheet(ctx, w, h, now / 1000, 1);
      drawSheet(ctx, w, h, now / 1000, -1);
    };
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      draw(performance.now());
    };
    const tick = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(tick);
    };
    resize();
    window.addEventListener("resize", resize);
    if (!still) frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 size-full" />;
}
