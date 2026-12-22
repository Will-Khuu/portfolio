export const sections = ["Me", "Projects", "Experience", "Skills", "Resume", "Contact"] as const;
export type Section = typeof sections[number];
