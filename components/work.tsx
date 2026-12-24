import type { Project } from "@/lib/api";
import { cn } from "@/lib/cn";
import { parseDescription, splitTitle } from "@/lib/text";
import { Card, CardNumber } from "./card";
import { CubeLane, CubeStop } from "./cube";
import { Gallery } from "./gallery";
import { ExternalIcon, GithubIcon, StarIcon } from "./icons";
import { NoteList } from "./notes";
import { ProjectView } from "./project-view";
import { Reveal } from "./reveal";
import { Accent } from "./section-title";

/** Keeps short words with a hyphen, like "E-Commerce", on one line. */
const unbroken = (text: string) =>
  text.split(" ").map((word, i) => (
    <span key={i} className={cn(word.includes("-") && word.length < 14 && "whitespace-nowrap")}>{i > 0 && " "}{word}</span>
  ));

function Pills({ p }: { p: Project }) {
  if (!p.technologies.length) return null;
  return (
    <ul aria-label="Built with" className="flex flex-wrap gap-2">
      {p.technologies.map((t) => <li key={t.id} className="pill">{t.name}</li>)}
    </ul>
  );
}

/** The large view of a project: all pictures, the whole description and the links. */
function ProjectDetails({ p, name }: { p: Project; name: string }) {
  const { intro, notes } = parseDescription(p.description);
  return (
    <div className="grid gap-6 p-4 pt-0 md:p-6 md:pt-0">
      {/* On computers the pictures and the text are side by side, so both are in view at once. */}
      <div className={cn("grid items-center gap-6", p.images.length > 0 && "lg:grid-cols-[1.35fr_1fr] lg:gap-8")}>
        {p.images.length > 0 && <div className="min-w-0"><Gallery images={p.images} title={name} /></div>}
        <div className="grid min-w-0 gap-5">
          {intro.map((t, i) => <p key={i} className="body-3 max-w-[72ch] text-mute">{t}</p>)}
          <Pills p={p} />
          {(p.liveUrl || p.githubUrl) && (
            <div className="flex flex-wrap gap-3">
              {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Live site <ExternalIcon /></a>}
              {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary"><GithubIcon /> Source</a>}
            </div>
          )}
        </div>
      </div>
      {notes.length > 0 && (
        <div className="border-t border-line pt-5">
          <h4 className="card-title mb-4 text-2xl">What went into it</h4>
          <NoteList notes={notes} className="grid gap-5 md:grid-cols-2 md:gap-x-10" />
        </div>
      )}
    </div>
  );
}

function Cover({ p, name, className }: { p: Project; name: string; className?: string }) {
  return (
    <div className={cn("overflow-hidden bg-raise", className)}>
      {p.images.length > 0 ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={p.images[0].url}
          alt={`${name}, main screen`}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 ease-settle group-hover/card:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
        />
      ) : (
        <div aria-hidden="true" className="heading-5 flex size-full items-end p-4 text-mute">{name}</div>
      )}
    </div>
  );
}

/** The first project: a large picture that fills its side of the card, and the text beside it. */
function LeadCard({ p }: { p: Project }) {
  const { name, kind } = splitTitle(p.title);
  const { intro } = parseDescription(p.description);
  return (
    <Card tilt className="group/card card-frame card-lit">
      <div className="xl:grid xl:min-h-[26rem] xl:grid-cols-[1.45fr_1fr]">
        <div className="relative">
          <Cover p={p} name={name} className="card-cover aspect-[4/3] md:aspect-[16/9] xl:absolute xl:inset-0 xl:aspect-auto" />
          <p className="pill absolute top-4 left-4 flex items-center gap-2 bg-night/80 md:top-5 md:left-5"><StarIcon className="text-sm text-rose" /> Featured project</p>
        </div>
        <div className="flex flex-col items-start justify-center gap-5 p-5 md:p-7 xl:py-8 xl:pl-6">
          <div className="w-full">
            <CardNumber n={1} />
            <h3 className="card-title mt-3 break-words md:text-4xl xl:text-3xl 2xl:text-4xl">{unbroken(name)}</h3>
            {kind && <p className="title-4 mt-1 text-gold">{unbroken(kind)}</p>}
          </div>
          {intro.slice(0, 1).map((t) => <p key={t} className="body-6 line-clamp-5 text-mute">{t}</p>)}
          <Pills p={p} />
          <ProjectView name={name} kind={kind} look="button"><ProjectDetails p={p} name={name} /></ProjectView>
        </div>
      </div>
    </Card>
  );
}

/** All other projects: number, picture, name and an arrow. A click anywhere on the card opens it. */
function SmallCard({ p, n, wide }: { p: Project; n: number; wide: boolean }) {
  const { name, kind } = splitTitle(p.title);
  return (
    <Card className="group/card card-small card-frame h-full p-4">
      <CardNumber n={n} />
      <div className={cn("mt-3 flex flex-col gap-4 xl:flex-row xl:items-center", wide && "md:flex-row md:items-center")}>
        <Cover p={p} name={name} className={cn("aspect-[16/9] w-full shrink-0 rounded-xl", wide ? "md:w-[42%] xl:w-[38%]" : "xl:w-[60%]")} />
        <div className="flex min-w-0 flex-1 items-end justify-between gap-4 xl:flex-col xl:items-start">
          <div className="max-w-full min-w-0">
            {p.featured && <p className="label mb-1 text-gold">Featured</p>}
            <h3 className="card-title text-2xl break-words">{unbroken(name)}</h3>
            {kind && <p className="body-6 mt-1 text-mute">{unbroken(kind)}</p>}
          </div>
          <ProjectView name={name} kind={kind} look="arrow"><ProjectDetails p={p} name={name} /></ProjectView>
        </div>
      </div>
    </Card>
  );
}

export function Work({ projects }: { projects: Project[] }) {
  // The API sends them in the order set in the admin, and the first gets the big card.
  const [lead, ...others] = projects;
  return (
    <section id="work">
      <div className="shell section-space lg:grid lg:grid-cols-[17.5rem_minmax(0,1fr)] lg:gap-12">
        {/* On computers the title stays in view on the left while the projects pass, and the cube rolls below it. */}
        <div className="relative mb-10 lg:mb-0">
          <div className="relative lg:sticky lg:top-28">
            <CubeStop way="enter" className="absolute top-0 -right-2 h-11 w-10 lg:hidden" />
            <span aria-hidden="true" className="mb-5 block h-1 w-14 rounded-full bg-crimson" />
            <Reveal variant="heading"><h2 className="heading-3 md:heading-2">Selected <Accent>work</Accent></h2></Reveal>
            <p className="body-3 mt-4 max-w-[34ch] text-mute max-sm:pr-14">A showcase of projects I&apos;ve built, from full-stack applications to <span className="whitespace-nowrap">real-world</span> solutions.</p>
          </div>
          {lead && <CubeLane className="absolute inset-x-0 top-[21rem] bottom-32 hidden lg:block" />}
        </div>
        {lead ? (
          <div className="relative grid content-start gap-6 md:grid-cols-2">
            {/* The cube arrives behind the big card and comes out on its left. */}
            <CubeStop className="absolute top-52 left-20 hidden h-10 w-10 lg:block" />
            <Reveal variant="stand" className="min-w-0 md:col-span-2"><LeadCard p={lead} /></Reveal>
            {others.map((p, i) => {
              // One card left over at the end fills its row.
              const wide = i % 2 === 0 && i === others.length - 1;
              return (
                <Reveal key={p.id} variant={i % 2 ? "from-right" : "from-left"} order={i % 2} className={cn("min-w-0", wide && "md:col-span-2")}>
                  <SmallCard p={p} n={i + 2} wide={wide} />
                </Reveal>
              );
            })}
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
