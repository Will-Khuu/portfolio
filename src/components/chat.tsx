"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Card, sections, type Section } from "@/components/cards";
import { profile } from "@/content/profile";
import type { ChatMessage } from "@/lib/chat-guards";

type Message = ChatMessage & { card?: Section };
const failure = "Something went wrong. Try again.";
function readCount() {
  try {
    const count = Number(localStorage.getItem("chat-questions"));
    return Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  } catch { return 0; }
}
function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
}

export function Chat() {
  const storedCount = useSyncExternalStore(subscribe, readCount, () => 0);
  const [sessionCount, setSessionCount] = useState(0);
  const count = Math.max(storedCount, sessionCount);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);

  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current || count >= 4 || !input.trim()) return;
    locked.current = true;
    setBusy(true);
    const question: Message = { role: "user", content: input.trim() };
    const prior: ChatMessage[] = [...messages, question].map(({ role, content, card }) => ({ role, content: content || `(Opened my ${card} card.)` }));
    setMessages([...messages, question, { role: "assistant", content: "" }]);
    setInput("");
    const nextCount = Math.max(count, readCount()) + 1;
    setSessionCount(nextCount);
    try { localStorage.setItem("chat-questions", String(nextCount)); } catch {}
    const update = (change: (message: Message) => Message) => setMessages((current) => current.map((message, index) => index === current.length - 1 ? change(message) : message));
    let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: prior }) });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(response.status === 429 ? "Too many questions from your network. Try again later." : typeof data.error === "string" ? data.error : failure);
      }
      if (!response.body) throw new Error(failure);
      reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finished = false;
      let hasReply = false;
      const consume = (line: string) => {
        if (!line.trim() || finished) return;
        const event = JSON.parse(line);
        if (event.type === "text" && typeof event.text === "string") {
          hasReply ||= event.text.length > 0;
          update((message) => ({ ...message, content: message.content + event.text }));
        } else if (event.type === "card") {
          const section = sections.find((section) => section === event.section);
          if (section) {
            hasReply = true;
            update((message) => ({ ...message, card: message.card ?? section }));
          }
        } else if (event.type === "error") {
          throw new Error(typeof event.error === "string" ? event.error : failure);
        } else if (event.type === "done") {
          if (!hasReply) throw new Error(failure);
          finished = true;
        }
      };
      while (!finished) {
        const { value, done } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) consume(line);
        if (done) { consume(buffer); break; }
      }
      if (!finished) throw new Error(failure);
    } catch (error) {
      update(() => ({ role: "assistant", content: error instanceof Error ? error.message : failure }));
    } finally {
      await reader?.cancel().catch(() => {});
      reader?.releaseLock();
      locked.current = false;
      setBusy(false);
    }
  }

  return <section aria-label="Ask William" className="mb-9">
    <div aria-live="polite" className="space-y-5">
      {messages.map((message, index) => <div key={index} className={message.role === "user" ? "flex justify-end" : ""}>
        {message.role === "user" ? <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl bg-zinc-100 px-4 py-3">{message.content}</p> : <div>
          <p className="whitespace-pre-wrap break-words">{message.content || (busy ? "Thinking…" : "")}</p>
          {message.card && <div className="mt-4 rounded-2xl border border-zinc-200 p-6 sm:p-8"><Card section={message.card} /></div>}
        </div>}
      </div>)}
    </div>
    <p className="mb-3 mt-5 text-sm text-zinc-500">This is an AI version of me. It answers from my resume, so email me for anything else.</p>
    {count >= 4 ? <p>That&apos;s all the questions for now. Email me at <a href={`mailto:${profile.email}`}>{profile.email}</a> and I&apos;ll get back to you.</p> : <form onSubmit={submit} className="flex gap-2">
      <input aria-label="Ask a question" maxLength={500} placeholder="Ask me about my projects, experience, or skills" value={input} onChange={(event) => setInput(event.target.value)} disabled={busy} className="min-h-11 min-w-0 flex-1 rounded-xl border border-zinc-200 px-3 text-sm disabled:opacity-50" />
      <button disabled={busy || !input.trim()} className="min-h-11 rounded-full bg-blue-700 px-5 py-2 font-medium text-white disabled:opacity-50" type="submit">Send</button>
    </form>}
  </section>;
}
