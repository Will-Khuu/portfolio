import { panelLabel, type PanelId } from "../content/sources.ts";
import type { ChatMessage } from "./chat-guards.ts";

export type HistoryMessage =
  | { role: "user"; content: string }
  | { role: "assistant"; content: string; panel: PanelId | null };

export function buildHistory(messages: HistoryMessage[], question: string): ChatMessage[] {
  const nextQuestion: HistoryMessage = { role: "user", content: question.trim().slice(0, 500) };
  return [...messages.slice(-6), nextQuestion].map((message) => {
    let content = message.content;
    const needsSummary = message.role === "assistant" && !content;
    if (needsSummary) {
      if (message.panel !== null) {
        content = `(Opened my ${panelLabel(message.panel).title} panel.)`;
      } else {
        content = "(No reply.)";
      }
    }
    if (message.role === "assistant") content = content.slice(0, 4000);
    return { role: message.role, content };
  });
}

export function stripMarkdown(text: string): string {
  return text.replace(/\*\*|__/g, "");
}
