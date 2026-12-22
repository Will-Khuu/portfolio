import { profile, intros } from "./profile.ts";

export type SourceId = "about" | "skills" | "resume" | "contact" | `projects/${string}` | `experience/${string}`;
export type PanelId = SourceId | "projects" | "experience";
export type IntroPanel = keyof typeof intros;

export const sourceIds: readonly SourceId[] = [
  "about", "skills", "resume", "contact",
  ...profile.projects.map((project): SourceId => `projects/${project.slug}`),
  ...profile.experience.map((job): SourceId => `experience/${job.slug}`),
];

export const panelIds: readonly PanelId[] = [...sourceIds, "projects", "experience"];

export function isSourceId(value: unknown): value is SourceId {
  return sourceIds.some((id) => id === value);
}

export function isPanelId(value: unknown): value is PanelId {
  return panelIds.some((id) => id === value);
}

export function panelLabel(id: PanelId): { title: string; kind: string } {
  if (id.startsWith("projects/")) {
    const project = profile.projects.find((project) => `projects/${project.slug}` === id);
    if (!project) throw new Error(`Unknown project: ${id}`);
    return { title: project.name, kind: "Project" };
  }
  if (id.startsWith("experience/")) {
    const job = profile.experience.find((job) => `experience/${job.slug}` === id);
    if (!job) throw new Error(`Unknown experience: ${id}`);
    return { title: `${job.role} · ${job.org}`, kind: "Experience" };
  }
  switch (id) {
    case "projects": return { title: "Projects", kind: "Overview" };
    case "experience": return { title: "Experience", kind: "Overview" };
    case "about": return { title: "About me", kind: "Profile" };
    case "skills": return { title: "Skills", kind: "Profile" };
    case "resume": return { title: "Resume", kind: "PDF" };
    case "contact": return { title: "Contact", kind: "Profile" };
    default: throw new Error(`Unknown panel: ${id}`);
  }
}
