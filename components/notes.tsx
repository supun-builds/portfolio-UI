import { cn } from "@/lib/cn";
import type { Note } from "@/lib/text";
import { CaretDownIcon } from "./icons";

interface NotesProps {
  title: string;
  notes: Note[];
  /** inline: a link in running text. bar: a full width strip closing a card. wide: a bar whose notes sit in columns. */
  layout?: "inline" | "bar" | "wide";
}

export function Notes({ title, notes, layout = "inline" }: NotesProps) {
  if (!notes.length) return null;
  const bar = layout !== "inline";
  return (
    <details className={cn(bar && "mt-2")}>
      <summary
        className={cn(
          bar
            ? "card-foot min-h-12 pt-1 transition-colors duration-300 ease-settle hover:text-rose"
            : "button-sm inline-flex items-center gap-2 py-2"
        )}
      >
        <span className={cn(!bar && "text-link")}>{title}</span>
        <CaretDownIcon className={cn("caret", bar && "text-rose")} />
      </summary>
      <ul
        className={cn(
          "settle",
          bar ? "grid gap-5 px-2 pt-4 pb-4 md:px-3" : "mt-3 space-y-4",
          layout === "wide" && "md:grid-cols-2 md:gap-x-10 lg:grid-cols-3"
        )}
      >
        {notes.map((n, i) => (
          <li key={i} className="body-6 max-w-[72ch] text-mute">
            {n.label && <strong className="block font-semibold text-cream">{n.label}</strong>}
            {n.text}
          </li>
        ))}
      </ul>
    </details>
  );
}
