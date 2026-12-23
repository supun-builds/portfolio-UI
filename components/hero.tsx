import type { CSSProperties } from "react";
import type { Profile, Project } from "@/lib/api";
import { fitName } from "@/lib/fit-name";
import { splitTitle } from "@/lib/text";
import { HeroMotion } from "./hero-motion";
import { DownloadIcon, GithubIcon, LinkedinIcon } from "./icons";
import { Accent } from "./section-title";

/** Sparks that lift off the horizon: [left %, start height %, size px, delay s, duration s]. */
const EMBERS = [
  [38, 40, 3, 0, 7], [46, 30, 4, 2.4, 8], [53, 34, 2, 4.8, 6.5], [58, 26, 3, 1.2, 9], [63, 38, 5, 3.6, 7.5], [68, 30, 2, 5.6, 8],
  [73, 36, 4, 0.8, 6.8], [78, 28, 3, 3, 8.6], [83, 34, 2, 6.2, 7.2], [88, 24, 4, 1.8, 9.2], [93, 30, 3, 4.2, 7.8], [31, 26, 2, 6.8, 8.4],
];

/** Stars above the horizon: [left %, top %, size px, delay s, duration s]. */
const STARS = [
  [4, 30, 2, 0, 4.2], [9, 9, 1.5, 1.6, 5], [14, 38, 2, 2.8, 4.6], [20, 22, 1.5, 0.7, 5.4], [26, 6, 2, 3.4, 4], [32, 34, 2.5, 1.1, 5.2],
  [37, 16, 1.5, 2.2, 4.4], [43, 40, 2, 0.4, 4.8], [48, 8, 2, 3, 5.6], [55, 28, 1.5, 1.9, 4.2], [61, 36, 2.5, 0.9, 5], [66, 5, 2, 2.6, 4.6],
  [71, 32, 2, 3.8, 5.2], [76, 18, 1.5, 0.2, 4], [81, 39, 2.5, 1.4, 4.8], [86, 10, 2, 2.9, 5.4], [90, 31, 2, 0.6, 4.4], [94, 20, 2.5, 3.2, 5], [97, 37, 1.5, 2, 4.6],
];

/** Shooting stars: [left %, top %, delay s, duration s]. Each is only visible for a moment of its cycle. */
const STREAKS = [[88, 4, 2, 11], [62, 2, 6.5, 14], [104, 16, 10, 17]];

/** One half of the name. Letters rise in on load, then roll through a crimson copy of themselves every few seconds. */
function NameHalf({ text, from }: { text: string; from: number }) {
  return (
    <span className="hero-name-half">
      {[...text].map((c, i) => (
        <span key={i} className="hero-letter" style={{ "--i": from + i } as CSSProperties}>
          <span className="hero-roll" data-letter={c}>{c === " " ? "\u00a0" : c}</span>
        </span>
      ))}
    </span>
  );
}

export function Hero({ profile, projects }: { profile: Profile; projects: Project[] }) {
  const name = profile.fullName?.trim() || "Supun Silva";
  const location = profile.location?.trim() || "Sri Lanka";
  const words = (profile.headline?.trim() || "Building Smart Solutions.").split(/\s+/);
  const last = words.length > 1 ? words.pop() : undefined;
  const bio =
    profile.bio?.trim() ||
    "I build online stores, mobile apps and the APIs behind them, mostly with Next.js, Node.js and Flutter. My final year thesis was a secure voting system for simulated elections.";
  const live = projects.find((p) => p.liveUrl);
  const fit = fitName(name);

  return (
    <HeroMotion className="hero">
      {/* The copy moves faster than the name, so the role line never slides onto it. */}
      <div aria-hidden="true" className="hero-layer hero-sky" style={{ "--share": 0.6 } as CSSProperties}>
        {/* The horizon comes last: its dark disc hides the lower half of everything behind it. */}
        <div className="hero-rays" />
        <div className="hero-glow" />
        {STARS.map(([x, y, size, delay, duration], i) => (
          <span key={i} className="hero-star" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `${delay}s`, animationDuration: `${duration}s` }} />
        ))}
        {STREAKS.map(([x, y, delay, duration], i) => (
          <span key={i} className="hero-streak" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${delay}s`, animationDuration: `${duration}s` }} />
        ))}
        <div className="hero-wave" />
        <div className="hero-wave" style={{ animationDelay: "-4.5s" }} />
        <div className="hero-horizon" />
      </div>
      <div aria-hidden="true" className="absolute inset-0">
        {EMBERS.map(([x, y, size, delay, duration], i) => (
          <span key={i} className="hero-ember" style={{ left: `${x}%`, bottom: `${y}%`, width: size, height: size, animationDelay: `${delay}s`, animationDuration: `${duration}s` }} />
        ))}
      </div>
      <div className="shell h-full">
        <div className="hero-stage" style={{ "--name-width": fit.width, "--name-shift": fit.shift } as CSSProperties}>
          <div className="hero-layer relative z-10" style={{ "--share": 0.32 } as CSSProperties}>
            <h1 className="hero-name" aria-label={name}>
              <span aria-hidden="true" className="contents">
                <NameHalf text={fit.left} from={0} />
                {fit.right && <NameHalf text={fit.right} from={fit.left.length} />}
              </span>
            </h1>
            <p className="hero-role">
              <span>Full stack developer<span className="sr-only">,</span></span>
              <span>{location}</span>
            </p>
          </div>

          <div className="hero-layer hero-portrait" style={{ "--share": 0.16 } as CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/hero-portrait.webp" alt={`Portrait of ${name}`} fetchPriority="high" />
          </div>

          <div className="hero-layer hero-copy" style={{ "--share": 0.42 } as CSSProperties}>
            <div className="lg:max-w-[calc(var(--stage)*0.27)]">
              {profile.openToWork && (
                <p className="flex items-center gap-2 font-mono text-xs text-gold">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" /> Open to work
                </p>
              )}
              <p className="heading-3 mt-4">{words.join(" ")} {last && <Accent>{last}</Accent>}</p>
              <p className="body-3 mt-4 max-w-[52ch] text-mute">{bio}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#work" className="btn btn-primary">View projects</a>
                {profile.cvUrl && (
                  <a href={`${profile.cvUrl}?download=1`} className="btn btn-secondary bg-night/60"><DownloadIcon /> Download CV</a>
                )}
              </div>
            </div>
            <div className="flex items-center gap-4 lg:flex-col lg:items-end">
              {live && (
                <p className="font-mono text-xs text-mute">
                  Live now: <a href={live.liveUrl} target="_blank" rel="noopener noreferrer" className="text-link text-cream">{splitTitle(live.title).name}</a>
                </p>
              )}
              {(profile.githubUrl || profile.linkedinUrl) && (
                <div className="flex gap-3">
                  {profile.githubUrl && <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className="btn btn-secondary w-11 px-0 text-xl"><GithubIcon /></a>}
                  {profile.linkedinUrl && <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className="btn btn-secondary w-11 px-0 text-xl"><LinkedinIcon /></a>}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </HeroMotion>
  );
}
