import type { Note } from "@/lib/text";
import { CaretDownIcon } from "./icons";

export function NoteList({ notes, className }: { notes: Note[]; className?: string }) {
  return (
    <ul className={className}>
      {notes.map((n, i) => (
        <li key={i} className="body-6 max-w-[72ch] text-mute">
          {n.label && <strong className="block font-semibold text-cream">{n.label}</strong>}
          {n.text}
        </li>
      ))}
    </ul>
  );
}

/** A list that opens under a link in running text. */
export function Notes({ title, notes }: { title: string; notes: Note[] }) {
  if (!notes.length) return null;
  return (
    <details>
      <summary className="button-sm inline-flex items-center gap-2 py-2">
        <span className="text-link">{title}</span>
        <CaretDownIcon className="caret" />
      </summary>
      <NoteList notes={notes} className="settle mt-3 space-y-4" />
    </details>
  );
}
