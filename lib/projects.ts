import type { Project } from "./api";
import { splitTitle } from "./text";

/** Puts the project for the big card first: the featured one, or the first when none is featured. */
export function leadFirst(projects: Project[]): Project[] {
  const lead = projects.find((p) => p.featured) ?? projects[0];
  return lead ? [lead, ...projects.filter((p) => p !== lead)] : [];
}

/** Names of the projects built with a tool. */
export function projectsUsing(projects: Project[], techId: string): string[] {
  return projects.filter((p) => p.technologies.some((t) => t.id === techId)).map((p) => splitTitle(p.title).name);
}
