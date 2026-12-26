"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { paintOn, SIDES } from "@/lib/cube-path";
import { arrived, LOADER_NAME, rememberOpened, shortest } from "@/lib/loader";
import { CubeSides, cubeOnPage } from "./cube";
import { LoaderWaves } from "./loader-waves";

/** Turning of the cube, in degrees a second, and how it looks at the start. It is seen a little from above. */
const TURN = 48;
const START = { tilt: -28, yaw: 45 };
/** The bar stands full for a moment, then the screen fades while the cube flies to its place on the page. */
const FULL_MS = 260, FLIGHT_MS = 1100, FADE_MS = 450;

/** Floating numbers: [digit, left, top (in --u from the middle of the cube), size, colour, delay in s]. */
const DIGITS = [
  ["0", -13.6, -3.6, 1.5, "pink", 0], ["1", -11, -0.9, 1.1, "blue", 1.2], ["0", -15.1, 2, 1.3, "pink", 2.1], ["0", -17.4, 7, 1.6, "pink", 0.7],
  ["1", 10.8, -5.3, 1.1, "blue", 1.7], ["1", 16.5, -4.7, 1, "blue", 0.4], ["1", 18.7, -1.2, 1, "pink", 2.6], ["0", 15.8, 2.7, 1.3, "pink", 1], ["0", 12.4, 5.5, 1.4, "blue", 2.9], ["0", 17.4, 7.6, 1.5, "blue", 1.9],
] as const;
/** Faint rows of numbers: [text, left, top, colour]. */
const ROWS = [
  ["01000001010001", -31, 1.1, "pink"], ["00001010100010", -27.5, 2.7, "pink"], ["0000001010", -23, 4.1, "pink"],
  ["000000000011", 18.6, 4, "blue"], ["00001010011", 16, 5.3, "blue"], ["000101110100101", 23.8, 5.8, "blue"],
] as const;
/** Lines of light with a bright end: [left, top, width, end, colour, delay]. */
const STREAKS = [
  [-22.5, -1.2, 6.4, "right", "pink", 0], [-30, 6.7, 6.8, "right", "pink", 1.4], [22.3, 1.6, 8, "left", "blue", 0.8], [25.5, 8.8, 7, "left", "violet", 2.2],
] as const;

const at = (left: number, top: number): CSSProperties => ({ left: `calc(50% + var(--u) * ${left})`, top: `calc(50% + var(--u) * ${top})` });

/** The ring around the cube. It is drawn twice, cut in half: the far half behind the cube and the near half in front. */
const Orbit = ({ half }: { half: "far" | "near" }) => (
  <svg viewBox="-150 -60 300 120" className={`loader-orbit loader-orbit-${half}`}>
    <ellipse rx="138" ry="40" />
    {/* Three strokes with the same head, so the light gets thinner towards its tail. */}
    {[70, 46, 22].map((length, i) => (
      <ellipse key={length} rx="138" ry="40" pathLength={200} className="loader-comet" strokeDasharray={`0 ${70 - length} ${length} 130`} style={{ strokeWidth: 2 + i * 1.7 }} />
    ))}
  </svg>
);

/**
 * The first thing on a visit: a turning cube, the name and a bar that follows what has really arrived. Then the cube flies to
 * its place in the hero. It is in the page for everyone, but only shown while <html> has data-loading (see lib/loader.ts).
 */
export function Loader() {
  const ref = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = ref.current, html = document.documentElement;
    if (!el) return;
    if (html.dataset.loading === undefined) return setGone(true);
    html.dataset.loading = "on";
    const cube = el.querySelector<HTMLElement>(".loader-cube")!, body = cube.querySelector<HTMLElement>(".cube-body")!;
    const sides = Array.from(body.children) as HTMLElement[];
    const bar = el.querySelector<HTMLElement>("[role=progressbar]")!, fill = bar.firstElementChild as HTMLElement;
    const percent = el.querySelector<HTMLElement>(".loader-percent")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const painted: string[] = [];
    let frame = 0, started = 0, length = 0, last = 0, fonts = false, shown = 0, full = 0, left = 0, yaw: number = START.yaw;
    let home: { x: number; y: number; size: number } | null = null, from = { yaw: 0, bob: 0 };
    document.fonts.ready.then(() => { fonts = true; });

    // Nothing behind the screen can be reached or scrolled while it is there.
    const behind = Array.from(el.parentElement!.children).filter((e): e is HTMLElement => e !== el && e instanceof HTMLElement && !/^(SCRIPT|STYLE|NEXT)/.test(e.tagName));
    behind.forEach((e) => { e.inert = true; });

    const pose = (tilt: number, turn: number) => {
      body.style.transform = `rotateX(${tilt.toFixed(2)}deg) rotateY(${turn.toFixed(2)}deg)`;
      sides.forEach((side, i) => {
        const paint = paintOn(SIDES[i], tilt + 28, turn, false);
        const key = paint && Object.values(paint).join();
        if (!paint || key === painted[i]) return;
        painted[i] = key!;
        Object.entries(paint).forEach(([name, value]) => side.style.setProperty(name, value));
      });
    };
    const finish = () => {
      cancelAnimationFrame(frame);
      html.dataset.loaded = "";
      delete html.dataset.loading;
      setGone(true);
    };
    const leave = (now: number) => {
      if (left) return;
      left = now;
      html.dataset.loading = "leaving";
      rememberOpened();
      behind.forEach((e) => { e.inert = false; });
      cube.style.transform = "";
      const b = cube.getBoundingClientRect();
      home = { x: b.left + b.width / 2, y: b.top + b.height / 2, size: b.width };
      from = { yaw, bob: Math.sin((now - started) / 700) * b.width * 0.05 };
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (!started) {
        // Counted from the first picture on the screen, which can come much later than the script on a slow start.
        started = last = now;
        length = shortest(now, still);
      }
      const passed = Math.min(now - last, 100);
      last = now;
      if (!left) {
        shown = Math.max(shown, Math.min((now - started) / length, shown + passed / 500, arrived(fonts)));
        const whole = Math.floor(shown * 100 + 0.001);
        fill.style.transform = `translateX(${(shown * 100 - 100).toFixed(1)}%)`;
        if (percent.textContent !== `${whole}%`) {
          percent.textContent = `${whole}%`;
          bar.setAttribute("aria-valuenow", String(whole));
        }
        if (shown >= 1) full ||= now;
        if (!still) {
          yaw += (TURN * passed) / 1000;
          pose(START.tilt + 5 * Math.sin((now - started) / 1100), yaw);
          cube.style.transform = `translateY(${(Math.sin((now - started) / 700) * 5).toFixed(2)}%)`;
        }
        if (full && now - full >= FULL_MS) leave(now);
        return;
      }
      const target = still ? null : cubeOnPage();
      if (now - left >= (target ? FLIGHT_MS : FADE_MS)) return finish();
      if (!target || !home) return;
      // It keeps turning the same way until it shows the side of the cube on the page.
      const t = (now - left) / FLIGHT_MS, eased = t * t * (3 - 2 * t);
      const turn = ((((target.yaw - from.yaw) % 360) + 360) % 360), tilt = START.tilt + (((((target.tilt - START.tilt) % 360) + 540) % 360) - 180) * eased;
      pose(tilt, from.yaw + (turn < 60 ? turn + 360 : turn) * eased);
      const y = home.y + from.bob;
      cube.style.transform = `translate(${((target.x - home.x) * eased).toFixed(2)}px, ${(from.bob + (target.y - y) * eased).toFixed(2)}px) scale(${(1 + (target.size / home.size - 1) * eased).toFixed(4)})`;
    };
    const skip = () => { if (!left && started) leave(performance.now()); };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") skip();
      else if (!left && /^(Arrow|Page|Home|End| )/.test(e.key) && !(e.target instanceof HTMLButtonElement)) e.preventDefault();
    };
    const hold = (e: Event) => { if (!left) e.preventDefault(); };

    frame = requestAnimationFrame(tick);
    el.addEventListener("click", skip);
    el.addEventListener("wheel", hold, { passive: false });
    el.addEventListener("touchmove", hold, { passive: false });
    window.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(frame);
      behind.forEach((e) => { e.inert = false; });
      el.removeEventListener("click", skip);
      el.removeEventListener("wheel", hold);
      el.removeEventListener("touchmove", hold);
      window.removeEventListener("keydown", key);
    };
  }, []);

  if (gone) return null;
  return (
    <div ref={ref} className="loader">
      <div aria-hidden="true" className="loader-back loader-fade">
        <div className="loader-smoke" />
        <div className="loader-floor"><div /></div>
        <LoaderWaves />
      </div>

      <div aria-hidden="true" className="loader-stage">
        <div className="loader-fade absolute inset-0">
          {ROWS.map(([text, x, y, color], i) => <span key={i} className={`loader-row loader-${color}`} style={at(x, y)}>{text}</span>)}
          {STREAKS.map(([x, y, width, end, color, delay], i) => (
            <span key={i} className={`loader-streak loader-${color}`} data-end={end} style={{ ...at(x, y), width: `calc(var(--u) * ${width})`, animationDelay: `${-delay}s` }} />
          ))}
          <svg viewBox="-150 -40 300 80" className="loader-base">
            <defs>
              <linearGradient id="loader-neon"><stop offset="0" stopColor="#ff5fc0" /><stop offset="0.38" stopColor="#ff2fa8" /><stop offset="0.6" stopColor="#5a9bff" /><stop offset="1" stopColor="#4fdcff" /></linearGradient>
            </defs>
            <ellipse rx="136" ry="24" strokeWidth="10" opacity="0.25" />
            <ellipse rx="136" ry="24" strokeWidth="3.5" />
          </svg>
          <Orbit half="far" />
        </div>
        <div className="loader-cube"><CubeSides turn={START.yaw} /></div>
        <div className="loader-fade absolute inset-0">
          <Orbit half="near" />
          {DIGITS.map(([digit, x, y, size, color, delay], i) => (
            <span key={i} className={`loader-digit loader-${color}`} style={{ ...at(x, y), fontSize: `calc(var(--u) * ${size})`, animationDelay: `${-delay}s` }}>{digit}</span>
          ))}
        </div>
      </div>

      <div className="loader-text loader-fade">
        <p className="loader-name">
          {LOADER_NAME.first}{" "}
          <span className="loader-last">
            {LOADER_NAME.last}
            <svg aria-hidden="true" viewBox="0 0 240 40" preserveAspectRatio="none"><path d="M2 34C60 18 150 8 238 12" pathLength={1} /></svg>
            <i aria-hidden="true" />
          </span>
        </p>
        <p className="loader-words"><span>Portfolio</span><b aria-hidden="true" /><span>Projects</span><b aria-hidden="true" /><span>Research</span></p>
        <p aria-hidden="true" className="loader-code">&lt;/&gt;</p>
        <div className="loader-bar">
          <p>Loading experience...</p>
          <p aria-hidden="true" className="loader-percent">0%</p>
          <div role="progressbar" aria-label="Loading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}><span /></div>
        </div>
      </div>
      <button type="button" className="loader-skip loader-fade">Skip</button>
    </div>
  );
}
