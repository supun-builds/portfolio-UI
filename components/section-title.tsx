import { Reveal } from "./reveal";

/** The crimson italic word used inside every heading. */
export function Accent({ children }: { children: React.ReactNode }) {
  return <em className="font-accent text-[1.12em] leading-none font-semibold tracking-tight text-rose lowercase italic">{children}</em>;
}

export function SectionTitle({ title, accent, children }: { title: string; accent: string; children?: React.ReactNode }) {
  return (
    <div className="mb-10 flex flex-col gap-4 md:mb-12 md:flex-row md:items-end md:justify-between md:gap-12">
      <Reveal variant="heading"><h2 className="heading-3 md:heading-2">{title} <Accent>{accent}</Accent></h2></Reveal>
      {children && <Reveal order={1}><div className="body-6 max-w-[46ch] text-mute md:text-right">{children}</div></Reveal>}
    </div>
  );
}
