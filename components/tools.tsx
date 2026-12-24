import type { Project, Tech } from "@/lib/api";
import { projectsUsing } from "@/lib/projects";
import { Reveal } from "./reveal";
import { SectionJoin } from "./section-join";
import { SectionTitle } from "./section-title";

export function Tools({ technologies, projects }: { technologies: Tech[]; projects: Project[] }) {
  if (!technologies.length) return null;
  return (
    <section id="tools">
      <SectionJoin kind="steps" />
      <div className="shell section-space">
        <SectionTitle title="Tools I" accent="build with">The languages, frameworks and services I reach for most.</SectionTitle>
        {/* Cards grow, so the last row always fills the width. */}
        <ul className="flex flex-wrap gap-3 md:gap-4">
          {technologies.map((t, i) => {
            const used = projectsUsing(projects, t.id);
            return (
              <li key={t.id} className="min-w-0 grow basis-[calc(50%-0.5rem)] lg:basis-[calc(33.333%-1rem)] xl:basis-[calc(25%-1rem)]">
                <Reveal variant="flip" order={i % 4} className="h-full">
                  <div className="flex h-full flex-col gap-4 card card-small card-frame p-4 sm:flex-row sm:items-center md:p-5">
                    <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5">
                      {t.logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={t.logoUrl} alt="" loading="lazy" className="size-full object-contain" />
                      ) : (
                        <span className="heading-6 text-night" aria-hidden="true">{t.name[0]}</span>
                      )}
                    </span>
                    <div className="min-w-0">
                      <h3 className="card-title text-2xl break-words">{t.name}</h3>
                      {used.length > 0 && <p className="mt-1 text-xs text-pretty break-words text-mute">Used in {used.join(", ")}</p>}
                    </div>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
