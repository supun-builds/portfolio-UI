import type { Profile } from "@/lib/api";
import { ContactForm } from "./contact-form";
import { Reveal } from "./reveal";
import { SectionJoin } from "./section-join";
import { Accent } from "./section-title";

export function Connect({ profile }: { profile: Profile }) {
  const intro = profile.connectText || "Have a role, a project or a question? Send a message and I'll get back to you.";
  const rows = [
    ["Email", profile.email, `mailto:${profile.email}`],
    ["Phone", profile.phone, `tel:${profile.phone?.replace(/\s+/g, "")}`],
    ["Based in", profile.location, ""],
    ["GitHub", profile.githubUrl && "View profile", profile.githubUrl],
    ["LinkedIn", profile.linkedinUrl && "View profile", profile.linkedinUrl],
  ].filter(([, value]) => value);

  return (
    <section id="connect">
      <SectionJoin kind="lift" />
      <div className="shell grid items-start section-space gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div>
          <Reveal variant="heading"><h2 className="heading-3 md:heading-2 lg:heading-1">Let&apos;s <Accent>connect</Accent></h2></Reveal>
          <p className="body-3 mt-4 max-w-[44ch] text-mute lg:mt-6 lg:text-xl lg:leading-8">{intro}</p>
          {profile.openToWork && <p className="label mt-6 text-gold">Open to new opportunities</p>}
          {rows.length > 0 && (
            <dl className="mt-8 space-y-4">
              {rows.map(([label, value, href]) => (
                <div key={label}>
                  <dt className="label text-mute">{label}</dt>
                  <dd className="body-1 mt-1 break-words">
                    {href ? <a href={href} className="text-link">{value}</a> : value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <Reveal variant="glide" order={1}><ContactForm /></Reveal>
      </div>
    </section>
  );
}
