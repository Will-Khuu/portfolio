import { isPanelId, type PanelId } from "../content/sources.ts";

export function parseShowPanel(input: unknown): PanelId | null {
  const isObject = input !== null && typeof input === "object";
  if (!isObject) return null;
  if (!("panel" in input)) return null;
  return isPanelId(input.panel) ? input.panel : null;
}
