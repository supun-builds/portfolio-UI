import type { Project } from "@/lib/api";
import { cn } from "@/lib/cn";
import { parseDescription, splitTitle } from "@/lib/text";
import { Gallery } from "./gallery";
import { ExternalIcon, GithubIcon } from "./icons";
import { Notes } from "./notes";
import { Reveal } from "./reveal";
import { SectionTitle } from "./section-title";

/** The lead card puts a large image beside the text. The others stack the text under the image. */
function ProjectCard({ p, lead = false }: { p: Project; lead?: boolean }) {
  const { name, kind } = splitTitle(p.title);
  const { intro, notes } = parseDescription(p.description);
  return (
    <article className="group/card border border-line bg-panel transition-colors duration-300 ease-settle hover:border-crimson">
      <div className={cn(lead && "lg:grid lg:grid-cols-[1.5fr_1fr]")}>
        <div className="flex flex-col justify-center bg-raise">
          {p.images.length > 0 ? (
            <Gallery images={p.images} title={name} />
          ) : (
            <div aria-hidden="true" className="heading-3 flex aspect-[4/3] items-end p-6 text-mute">{name}</div>
          )}
        </div>
        <div className={cn("flex flex-col justify-center gap-5 p-5 md:p-6", lead && "lg:p-8 xl:p-10")}>
          <div>
            {p.featured && <p className="label mb-2 text-gold">Featured</p>}
            <h3 className={lead ? "heading-3" : "heading-5"}>{name}</h3>
            {kind && <p className="title-4 mt-1 text-gold">{kind}</p>}
          </div>
          {intro.map((t, i) => <p key={i} className={cn("text-mute", lead ? "body-3" : "body-6")}>{t}</p>)}
          {p.technologies.length > 0 && (
            <ul aria-label="Built with" className="flex flex-wrap gap-2">
              {p.technologies.map((t) => (
                <li key={t.id} className="bg-raise px-2 py-1 font-mono text-xs text-cream">{t.name}</li>
              ))}
            </ul>
          )}
          {(p.liveUrl || p.githubUrl) && (
            <div className="flex flex-wrap gap-3">
              {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Live site <ExternalIcon /></a>}
              {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary"><GithubIcon /> Source</a>}
            </div>
          )}
        </div>
      </div>
      <Notes title="What went into it" notes={notes} layout={lead ? "wide" : "bar"} />
    </article>
  );
}

export function Work({ projects }: { projects: Project[] }) {
  return (
    <section id="work">
      <div className="shell section-space">
        <SectionTitle title="Selected" accent="work" />
        {projects.length ? (
          // The API sends them in the order set in the admin, and the first gets the big card.
          // items-start keeps each card at its own height, so opening one never stretches its neighbour.
          <div className="grid items-start gap-6 md:grid-cols-2">
            {projects.map((p, i) => (
              <Reveal key={p.id} order={i && (i - 1) % 2} className={cn("min-w-0", i === 0 && "md:col-span-2")}>
                <ProjectCard p={p} lead={i === 0} />
              </Reveal>
            ))}
          </div>
        ) : (
          <p className="body-3 max-w-[44ch] text-mute">
            Projects are being added. Until then, <a href="#connect" className="text-link text-cream">send me a message</a> and I can walk you through my work.
          </p>
        )}
      </div>
    </section>
  );
}
