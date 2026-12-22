"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import { sections, type Section } from "@/content/sections";
import { intros } from "@/content/profile";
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

export function useChat() {
  const storedCount = useSyncExternalStore(subscribe, readCount, () => 0);
  const [sessionCount, setSessionCount] = useState(0);
  const count = Math.max(storedCount, sessionCount);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);

  const scrollToMessage = useCallback((node: HTMLDivElement | null) => {
    node?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, []);

  async function submit(text: string) {
    if (locked.current || Math.max(count, readCount()) >= 4 || !text.trim()) return;
    locked.current = true;
    setBusy(true);
    const question: Message = { role: "user", content: text.trim().slice(0, 500) };
    const prior: ChatMessage[] = [...messages.slice(-6), question].map(({ role, content, card }) => ({ role, content: content || `(Opened my ${card} card.)` }));
    setMessages([...messages, question, { role: "assistant", content: "" }]);
    setInput("");
    const nextCount = Math.max(count, readCount()) + 1;
    setSessionCount(nextCount);
    try { localStorage.setItem("chat-questions", String(nextCount)); } catch {}
    const replyIndex = messages.length + 1;
    const update = (change: (message: Message) => Message) => setMessages((current) => current.map((message, index) => index === replyIndex ? change(message) : message));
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

  function chip(section: Section) {
    setMessages(current => [...current, { role: "user", content: section }, { role: "assistant", content: intros[section], card: section }]);
  }
  const openSection = useEffectEvent(chip);
  const submitQuery = useEffectEvent((question: string) => { void submit(question); });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const query = params.get("query");
    if (query === null) return;
    const question = query.trim();
    const section = sections.find((section) => section.toLowerCase() === question.toLowerCase());
    if (section) openSection(section);
    else if (question) submitQuery(question.slice(0, 500));
    const url = new URL(window.location.href);
    url.searchParams.delete("query");
    window.history.replaceState(window.history.state, "", url);
  }, []);

  return { messages, input, setInput, busy, count, submit, chip, scrollToMessage, reset: () => { if (!locked.current) { setMessages([]); setInput(""); } } };
}
