export interface Note { label: string; text: string }

/**
 * Descriptions are typed in the admin as an opening paragraph followed by "• Label: detail" lines.
 * Split them so the page can lead with the paragraph and list the rest properly.
 */
export function parseDescription(raw: string): { intro: string[]; notes: Note[] } {
  const intro: string[] = [];
  const notes: Note[] = [];
  for (const line of raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    if (/^[•*]\s*/.test(line)) {
      const body = line.replace(/^[•*]\s*/, "");
      const m = body.match(/^([^:.]{2,80}):\s+(.+)$/);
      notes.push(m ? { label: m[1], text: m[2] } : { label: "", text: body });
    } else if (!line.endsWith(":")) {
      intro.push(line); // lines ending in ":" are only list headers
    }
  }
  return { intro, notes };
}

/** "GadgetZone — Full-Stack Platform" → name "GadgetZone", kind "Full-Stack Platform" */
export function splitTitle(title: string): { name: string; kind: string } {
  const [name, ...rest] = title.split(/\s+[—–|-]\s+/);
  return { name, kind: rest.join(", ") };
}

/** Badges may start with an emoji in the admin; the site shows plain text. */
export const plainBadge = (s: string) => s.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "").replace(/\s*·\s*/g, ", ").trim();
