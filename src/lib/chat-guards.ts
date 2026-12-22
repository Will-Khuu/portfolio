export type ChatMessage = { role: "user" | "assistant"; content: string };
export const modes = ["default", "deep", "recruiter"] as const;
export type Mode = typeof modes[number];

export function validBody(body: unknown): body is { messages: ChatMessage[]; mode?: Mode } {
  if (!body || typeof body !== "object" || !("messages" in body)) return false;
  const invalidMode = "mode" in body && !modes.some((mode) => mode === body.mode);
  if (invalidMode) return false;
  const messages = body.messages;
  return Array.isArray(messages) && messages.length >= 1 && messages.length <= 8 &&
    messages.length % 2 === 1 &&
    messages.filter((message) => message?.role === "user").length <= 4 &&
    messages.every((message, index) => message &&
      message.role === (index % 2 === 0 ? "user" : "assistant") &&
      typeof message.content === "string" && message.content.trim().length > 0 &&
      message.content.length <= (message.role === "user" ? 500 : 4000));
}

export function rateLimit(timestamps: readonly number[], now: number) {
  const recent = timestamps.filter((time) => time > now - 3_600_000);
  const allowed = recent.length < 20;
  return { allowed, timestamps: allowed ? [...recent, now] : recent };
}
