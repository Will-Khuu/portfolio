import Anthropic from "@anthropic-ai/sdk";
import { sourceIds, panelIds } from "@/content/sources";
import { parseCite } from "@/lib/cite";
import { rateLimit, validBody } from "@/lib/chat-guards";
import { systemPrompt } from "@/lib/prompt";

const requests = new Map<string, number[]>();

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== request.headers.get("host")) return Response.json({ error: "Forbidden" }, { status: 403 });
    } catch {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
  }
  const now = Date.now();
  for (const [ip, times] of requests) {
    if (times.every((time) => time <= now - 3_600_000)) requests.delete(ip);
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const limit = rateLimit(requests.get(ip) ?? [], now);
  requests.set(ip, limit.timestamps);
  if (!limit.allowed) return Response.json({ error: "Too many questions from your network. Try again later." }, { status: 429 });
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid messages" }, { status: 400 }); }
  if (!validBody(body)) return Response.json({ error: "Invalid messages" }, { status: 400 });
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return Response.json({ error: "Chat is not configured" }, { status: 500 });
  const messages = body.messages;
  const mode = body.mode ?? "default";
  const abort = new AbortController();
  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      const send = (event: object) => { if (!abort.signal.aborted) controller.enqueue(encoder.encode(JSON.stringify(event) + "\n")); };
      try {
        const client = new Anthropic({ apiKey, maxRetries: 0 });
        let citeSeen = false;
        const reply = client.messages.stream({
          model: "claude-haiku-5-5",
          max_tokens: 2000,
          output_config: { effort: "low" },
          system: systemPrompt(mode),
          messages,
          tools: [{
            name: "cite",
            description: "Show which parts of William's profile the answer used, " +
              "and optionally open one in the side panel.",
            input_schema: {
              type: "object",
              properties: {
                sources: {
                  type: "array",
                  items: { type: "string", enum: [...sourceIds] },
                  minItems: 1,
                  maxItems: 4,
                },
                panel: { type: "string", enum: [...panelIds] },
              },
              required: ["sources"],
              additionalProperties: false,
            },
          }],
        }, { signal: abort.signal });
        reply.on("text", (text) => send({ type: "text", text }));
        reply.on("contentBlock", (block) => {
          const isFirstCite = !citeSeen && block.type === "tool_use" && block.name === "cite";
          if (!isFirstCite) return;
          citeSeen = true;
          const cite = parseCite(block.input);
          if (cite) send({ type: "cite", ...cite });
        });
        await reply.finalMessage();
        send({ type: "done" });
      } catch (error) {
        console.error(error);
        send({ type: "error", error: "Something went wrong. Try again." });
      } finally { if (!abort.signal.aborted) controller.close(); }
    },
    cancel() { abort.abort(); },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson", "cache-control": "no-store" } });
}
