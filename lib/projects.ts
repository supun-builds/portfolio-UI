import type { Project } from "./api";
import { splitTitle } from "./text";

/** Names of the projects built with a tool. */
export function projectsUsing(projects: Project[], techId: string): string[] {
  return projects.filter((p) => p.technologies.some((t) => t.id === techId)).map((p) => splitTitle(p.title).name);
}
