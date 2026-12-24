import type { CSSProperties } from "react";
import type { Profile, Project } from "@/lib/api";
import { fitName } from "@/lib/fit-name";
import { splitTitle } from "@/lib/text";
import { CubeStop } from "./cube";
import { HeroMotion } from "./hero-motion";
import { HeroSilk } from "./hero-silk";
import { DownloadIcon, ExternalIcon, GithubIcon, LinkedinIcon } from "./icons";
import { Accent } from "./section-title";

/** Sparks that lift off the horizon: [left %, start height %, size px, delay s, duration s]. */
const EMBERS = [
  [38, 40, 3, 0, 7], [46, 30, 4, 2.4, 8], [53, 34, 2, 4.8, 6.5], [58, 26, 3, 1.2, 9], [63, 38, 5, 3.6, 7.5], [68, 30, 2, 5.6, 8],
  [73, 36, 4, 0.8, 6.8], [78, 28, 3, 3, 8.6], [83, 34, 2, 6.2, 7.2], [88, 24, 4, 1.8, 9.2], [93, 30, 3, 4.2, 7.8], [31, 26, 2, 6.8, 8.4],
];

/** One half of the name. Letters rise in on load, then roll through a crimson copy of themselves every few seconds. */
function NameHalf({ text, from }: { text: string; from: number }) {
  return (
    <span className="hero-name-half">
      {[...text].map((c, i) => (
        <span key={i} className="hero-letter" style={{ "--i": from + i } as CSSProperties}>
          <span className="hero-roll">
            {/* Cream, crimson, cream, so the loop ends exactly where it began. */}
            {[0, 1, 2].map((k) => <span key={k} className="hero-block" data-letter={c}>{c === " " ? "\u00a0" : c}</span>)}
          </span>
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
  const liveTitle = splitTitle(live?.title ?? "");
  const fit = fitName(name);

  return (
    <HeroMotion className="hero">
      {/* The copy moves faster than the name, so the role line never slides onto it. */}
      <div aria-hidden="true" className="hero-layer hero-sky" style={{ "--share": 0.6 } as CSSProperties}>
        <div className="hero-horizon" />
        <HeroSilk />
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
            {/* On phones the cube starts beside the portrait and passes the text on its right. */}
            <CubeStop className="absolute -top-14 -right-2 h-10 w-10 lg:hidden" />
            <CubeStop way="straight" className="absolute inset-y-0 -right-2 w-10 lg:hidden" />
            <div className="lg:max-w-[calc(var(--stage)*0.27)]">
              {profile.openToWork && (
                <p className="flex items-center gap-2 font-mono text-xs text-gold">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" /> Open to work
                </p>
              )}
              <p className="heading-3 mt-4">{words.join(" ")} {last && <Accent>{last}</Accent>}</p>
              <p className="body-3 mt-4 max-w-[52ch] text-mute max-sm:pr-14">{bio}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#work" className="btn btn-primary">View projects</a>
                {profile.cvUrl && (
                  <a href={`${profile.cvUrl}?download=1`} className="btn btn-secondary bg-night/60"><DownloadIcon /> Download CV</a>
                )}
              </div>
            </div>
            <div className="relative flex items-center gap-4 lg:flex-col lg:items-end">
              {/* On computers it starts above this box, and passes it on the left. */}
              <CubeStop className="-ml-16 hidden h-40 w-36 self-start lg:block" />
              <CubeStop way="straight" className="absolute top-[7.25rem] right-full bottom-0 hidden w-42 lg:block" />
              {live && (
                <>
                  <p className="font-mono text-xs text-mute lg:hidden">
                    Live now: <a href={live.liveUrl} target="_blank" rel="noopener noreferrer" className="text-link text-cream">{liveTitle.name}</a>
                  </p>
                  <a
                    href={live.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden w-[calc(var(--stage)*0.21)] card card-small card-frame p-5 lg:block xl:p-6"
                  >
                    <span className="flex items-center gap-2 font-mono text-xs text-gold">
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-rose" /> Live now
                    </span>
                    <span className="card-title mt-3 block">{liveTitle.name}</span>
                    {liveTitle.kind && <span className="body-6 mt-1 block text-mute">{liveTitle.kind}</span>}
                    <span className="button-sm mt-4 flex items-center gap-2"><span className="text-link">Visit site</span> <ExternalIcon /></span>
                  </a>
                </>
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
