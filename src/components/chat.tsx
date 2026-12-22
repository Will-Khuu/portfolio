"use client";

import { useCallback, useEffect, useEffectEvent, useId, useRef, useState, useSyncExternalStore } from "react";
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

  const noteId = useId();
  const scrollToMessage = useCallback((node: HTMLDivElement | null) => {
    node?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, []);

  async function submit(text: string) {
    if (locked.current || Math.max(count, readCount()) >= 4 || !text.trim()) return;
    locked.current = true;
    setBusy(true);
    const question: Message = { role: "user", content: text.trim().slice(0, 500) };
    const prior: ChatMessage[] = [...messages, question].map(({ role, content, card }) => ({ role, content: content || `(Opened my ${card} card.)` }));
    setMessages([...messages, question, { role: "assistant", content: "" }]);
    setInput("");
    const nextCount = Math.max(count, readCount()) + 1;
    setSessionCount(nextCount);
    try { localStorage.setItem("chat-questions", String(nextCount)); } catch {}
    const update = (change: (message: Message) => Message) => setMessages((current) => current.map((message, index) => index === current.length - 1 ? change(message) : message));
    let hasReply = false;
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
      if (!hasReply) {
        const rolledBackCount = Math.max(0, Math.max(nextCount, readCount()) - 1);
        setSessionCount(rolledBackCount);
        try { localStorage.setItem("chat-questions", String(rolledBackCount)); } catch {}
      }
      update(() => ({ role: "assistant", content: error instanceof Error ? error.message : failure }));
    } finally {
      await reader?.cancel().catch(() => {});
      reader?.releaseLock();
      locked.current = false;
      setBusy(false);
    }
  }

  const submitQuery = useEffectEvent((question: string) => { void submit(question); });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const query = params.get("query");
    if (query === null) return;
    const question = query.trim();
    const section = sections.find((section) => section.toLowerCase() === question.toLowerCase());
    if (section) window.location.hash = section.toLowerCase();
    else if (question) submitQuery(question.slice(0, 500));
    const url = new URL(window.location.href);
    url.searchParams.delete("query");
    window.history.replaceState(window.history.state, "", url);
  }, []);

  return <section aria-label="Ask William" className="mb-9">
    <div aria-live="polite" className="space-y-5">
      {messages.map((message, index) => <div key={index} ref={message.role === "user" ? scrollToMessage : undefined} className={message.role === "user" ? "flex justify-end" : ""}>
        {message.role === "user" ? <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl bg-zinc-100 px-4 py-3">{message.content}</p> : <div>
          <p className="whitespace-pre-wrap break-words">{message.content || (busy ? <span className="text-zinc-500 motion-safe:animate-pulse">Thinking…</span> : "")}</p>
          {message.card && <div className="mt-4 rounded-2xl border border-zinc-200 p-6 sm:p-8"><Card section={message.card} /></div>}
        </div>}
      </div>)}
    </div>
    <p id={noteId} className="mb-3 mt-5 text-sm text-zinc-500">This is an AI version of me. It answers from my resume, so email me for anything else.</p>
    {count >= 4 ? <p>That&apos;s all the questions for now. Email me at <a href={`mailto:${profile.email}`}>{profile.email}</a> and I&apos;ll get back to you.</p> : <form onSubmit={(event) => { event.preventDefault(); void submit(input); }} className="flex gap-2">
      <input aria-describedby={noteId} aria-label="Ask a question" maxLength={500} placeholder="Ask me about my projects, experience, or skills" value={input} onChange={(event) => setInput(event.target.value)} disabled={busy} className="min-h-11 min-w-0 flex-1 rounded-xl border border-zinc-200 px-3 text-sm placeholder:text-zinc-500" />
      <button aria-label="Send question" disabled={busy || !input.trim()} className="min-h-11 rounded-full bg-blue-700 px-5 py-2 font-medium text-white disabled:opacity-50" type="submit">Send</button>
    </form>}
  </section>;
}
