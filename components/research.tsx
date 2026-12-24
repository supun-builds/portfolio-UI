import type { Profile, ResearchItem } from "@/lib/api";
import { parseDescription, plainBadge } from "@/lib/text";
import { Card, CardSide } from "./card";
import { Gallery } from "./gallery";
import { ExternalIcon, GithubIcon } from "./icons";
import { Notes } from "./notes";
import { Reveal } from "./reveal";
import { SectionJoin } from "./section-join";
import { SectionTitle } from "./section-title";

export function Research({ research, profile }: { research: ResearchItem[]; profile: Profile }) {
  if (!research?.length) return null;
  const profiles = [
    ["ResearchGate", profile.researchGateUrl],
    ["Medium", profile.mediumUrl],
  ].filter(([, url]) => url);

  return (
    <section id="research">
      <SectionJoin kind="dome" />
      <div className="shell section-space">
        <SectionTitle title="Research and" accent="writing">
          <p>{profile.researchSubtitle || "My final year thesis, conference abstracts and technical articles."}</p>
          {profiles.length > 0 && (
            <p className="mt-2 flex gap-4">
              {profiles.map(([label, url]) => (
                <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="text-link text-cream">{label}</a>
              ))}
            </p>
          )}
        </SectionTitle>
        <div className="space-y-16">
          {research.map((item) => <ResearchCard key={item.id} item={item} />)}
        </div>
      </div>
    </section>
  );
}

function ResearchCard({ item }: { item: ResearchItem }) {
  const { intro, notes } = parseDescription(item.description);
  const badge = plainBadge(item.badge ?? "");
  const links = [
    ["See the system", item.projectUrl],
    ["Read the paper", item.paperUrl],
  ].filter(([, url]) => url);

  return (
    <Card tilt className="card-frame">
      <div className={item.coverImageUrl ? "grid lg:grid-cols-[1fr_1.35fr]" : undefined}>
        {item.coverImageUrl && (
          <div className="p-5 pb-0 sm:p-8 sm:pb-0 lg:pr-0 lg:pb-8">
            <Reveal variant="uncover-side" className="rounded-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.coverImageUrl} alt={`Printed copy of the thesis: ${item.title}`} loading="lazy" className="aspect-[4/5] w-full rounded-2xl bg-raise object-cover" />
            </Reveal>
          </div>
        )}
        <Reveal variant="slide" order={2} className="flex flex-col justify-center">
          <div className="flex flex-col gap-6 p-5 sm:p-8 lg:p-12 lg:pr-16">
            <div>
              {badge && <p className="label text-gold">{badge}</p>}
              <h3 className="card-title mt-3 break-words md:text-4xl">{item.title}</h3>
              {item.authors && <p className="body-6 mt-3 text-mute">{item.authors.replace(/\s*·\s*/g, ", ")}</p>}
            </div>
            {intro.map((t, i) => <p key={i} className="body-3 max-w-[72ch] text-mute">{t}</p>)}
            <Notes title="How it was designed" notes={notes} />
            <div className="flex flex-wrap gap-3">
              {item.thesisUrl && <a href={item.thesisUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Read the thesis <ExternalIcon /></a>}
              {links.map(([label, url]) => (
                <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">{label} <ExternalIcon /></a>
              ))}
              {item.githubUrl && <a href={item.githubUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary"><GithubIcon /> Source</a>}
            </div>
          </div>
        </Reveal>
      </div>
      {item.images?.length > 0 && (
        <div className="border-t border-line p-5 sm:p-8 lg:pr-16">
          <h4 className="card-title mb-6">Screens and diagrams</h4>
          <Reveal><Gallery images={item.images} title={item.title} layout="collage" /></Reveal>
        </div>
      )}
      <CardSide>Research and writing</CardSide>
    </Card>
  );
}
