import { getPortfolio } from "@/lib/api";
import { Certifications } from "@/components/certifications";
import { Connect } from "@/components/connect";
import { Cube } from "@/components/cube";
import { Hero } from "@/components/hero";
import { ArrowUpIcon } from "@/components/icons";
import { Loader } from "@/components/loader";
import { Nav } from "@/components/nav";
import { Research } from "@/components/research";
import { Ribbons } from "@/components/ribbons";
import { Tools } from "@/components/tools";
import { Work } from "@/components/work";

export const revalidate = 60;

export default async function Home() {
  const { profile, projects, technologies, research, certifications } = await getPortfolio();
  const name = profile.fullName || "Supun Silva";
  const links = [
    { label: "Work", id: "work" },
    ...(research.length ? [{ label: "Research", id: "research" }] : []),
    ...(certifications.length ? [{ label: "Certificates", id: "certificates" }] : []),
    ...(technologies.length ? [{ label: "Tools", id: "tools" }] : []),
  ];
  return (
    <>
      <Loader />
      <a href="#work" className="btn btn-primary sr-only z-50 focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2">Skip to projects</a>
      <Nav name={name} links={links} />
      <main className={technologies.length ? "has-ribbons" : undefined}>
        <Hero profile={profile} projects={projects} />
        {/* Opaque and above the hero, so it slides over it while the hero lags behind. */}
        <div className="sections">
          <Cube />
          <Ribbons words={technologies.map((t) => t.name)} />
          <Work projects={projects} />
          <Research research={research} profile={profile} />
          <Certifications certifications={certifications} />
          <Tools technologies={technologies} projects={projects} />
          <Connect profile={profile} />
        </div>
      </main>
      <footer className="border-t border-line">
        <div className="shell flex font-mono text-xs text-mute flex-wrap items-center justify-between gap-4 py-8">
          <p>© {new Date().getFullYear()} {name}</p>
          <a href="#top" className="inline-flex items-center gap-2 hover:text-cream">Back to top <ArrowUpIcon /></a>
        </div>
      </footer>
    </>
  );
}
