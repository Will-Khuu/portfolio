import { isPanelId, isSourceId, type PanelId, type SourceId } from "../content/sources.ts";

export type Cite = { sources: SourceId[]; panel: PanelId | null };

export function parseCite(input: unknown): Cite | null {
  const isObject = input !== null && typeof input === "object";
  if (!isObject) return null;
  if (!("sources" in input) || !Array.isArray(input.sources)) return null;
  const sources = [...new Set(input.sources.filter(isSourceId))].slice(0, 4);
  if (!sources.length) return null;
  const panel = "panel" in input && isPanelId(input.panel) ? input.panel : null;
  return { sources, panel };
}
