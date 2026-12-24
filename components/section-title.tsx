import { CubeStop } from "./cube";
import { Reveal } from "./reveal";

/** The crimson italic word used inside every heading. */
export function Accent({ children }: { children: React.ReactNode }) {
  return <em className="font-accent text-[1.12em] leading-none font-semibold tracking-tight text-rose lowercase italic">{children}</em>;
}

export function SectionTitle({ title, accent, children }: { title: string; accent: string; children?: React.ReactNode }) {
  return (
    <div className="relative mb-10 flex flex-col gap-4 md:mb-12 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
      <Reveal variant="heading"><h2 className="heading-3 md:heading-2">{title} <Accent>{accent}</Accent></h2></Reveal>
      {/* The cube passes between the title and the text beside it, or along the right edge where they are stacked. */}
      <CubeStop way="enter" className="absolute top-0 -right-2 h-11 w-10 lg:static lg:h-14 lg:w-auto lg:min-w-28 lg:flex-1" />
      {children && <Reveal order={1}><div className="body-6 max-w-[46ch] text-mute max-sm:pr-14 lg:text-right">{children}</div></Reveal>}
    </div>
  );
}
