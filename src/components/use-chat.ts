"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import { intros } from "@/content/profile";
import { panelLabel, type IntroPanel, type PanelId, type SourceId } from "@/content/sources";
import type { Mode } from "@/lib/chat-guards";
import { parseCite } from "@/lib/cite";
import { buildHistory } from "@/lib/history";

export type UserMessage = { role: "user"; content: string };
export type AssistantMessage = { role: "assistant"; content: string; sources: SourceId[]; panel: PanelId | null };
export type Message = UserMessage | AssistantMessage;

const failure = "Something went wrong. Try again.";

function readCount() {
  try {
    const count = Number(localStorage.getItem("chat-questions"));
    return Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  } catch {}
  return 0;
}

function storeCount(count: number) {
  try {
    localStorage.setItem("chat-questions", String(count));
  } catch {}
}

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
}

export function useChat(options: {
  onPanel: (id: PanelId, askedAt: number) => void;
  onQuery(): void;
}): {
  messages: Message[];
  input: string;
  setInput(v: string): void;
  busy: boolean;
  count: number;
  submit(text: string, mode: Mode): Promise<void>;
  chip(id: IntroPanel): void;
  scrollToMessage(node: HTMLDivElement | null): void;
  reset(): void;
} {
  const storedCount = useSyncExternalStore(subscribe, readCount, () => 0);
  const [sessionCount, setSessionCount] = useState(0);
  const count = Math.max(storedCount, sessionCount);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);

  const scrollToMessage = useCallback((node: HTMLDivElement | null) => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node?.scrollIntoView({ block: "start", behavior: reducedMotion ? "auto" : "smooth" });
  }, []);

  async function submit(text: string, mode: Mode) {
    const askedAt = Date.now();
    const unavailable = locked.current || Math.max(count, readCount()) >= 4 || !text.trim();
    if (unavailable) return;
    locked.current = true;
    setBusy(true);
    const question: UserMessage = { role: "user", content: text.trim().slice(0, 500) };
    const prior = buildHistory(messages, text);
    setMessages([...messages, question, { role: "assistant", content: "", sources: [], panel: null }]);
    setInput("");
    const nextCount = Math.max(count, readCount()) + 1;
    setSessionCount(nextCount);
    storeCount(nextCount);
    const replyIndex = messages.length + 1;
    const update = (change: (message: AssistantMessage) => AssistantMessage) => {
      setMessages((current) => current.map((message, index) => {
        const isReply = index === replyIndex && message.role === "assistant";
        return isReply ? change(message) : message;
      }));
    };
    let hasReply = false;
    let citeSeen = false;
    let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: prior, mode }),
      });
      if (!response.ok) {
        let errorMessage = failure;
        try {
          const data: unknown = await response.json();
          const isObject = data !== null && typeof data === "object";
          if (isObject && "error" in data && typeof data.error === "string") errorMessage = data.error;
        } catch {}
        if (response.status === 429) errorMessage = "Too many questions from your network. Try again later.";
        throw new Error(errorMessage);
      }
      if (!response.body) throw new Error(failure);
      reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finished = false;
      const consume = (line: string) => {
        const skipLine = !line.trim() || finished;
        if (skipLine) return;
        const event: unknown = JSON.parse(line);
        const isObject = event !== null && typeof event === "object";
        if (!isObject || !("type" in event)) return;
        if (event.type === "text") {
          if (!("text" in event) || typeof event.text !== "string") return;
          const text = event.text;
          hasReply ||= text.length > 0;
          update((message) => ({ ...message, content: message.content + text }));
        } else if (event.type === "cite") {
          if (citeSeen) return;
          citeSeen = true;
          const cite = parseCite(event);
          if (cite) {
            hasReply = true;
            update((message) => ({ ...message, ...cite }));
            if (cite.panel) options.onPanel(cite.panel, askedAt);
          }
        } else if (event.type === "error") {
          const message = "error" in event && typeof event.error === "string" ? event.error : failure;
          throw new Error(message);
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
        if (done) {
          consume(buffer);
          break;
        }
      }
      if (!finished) throw new Error(failure);
    } catch (error) {
      if (!hasReply) {
        const rolledBackCount = Math.max(0, Math.max(nextCount, readCount()) - 1);
        setSessionCount(rolledBackCount);
        storeCount(rolledBackCount);
      }
      update(() => ({
        role: "assistant",
        content: error instanceof Error ? error.message : failure,
        sources: [],
        panel: null,
      }));
    } finally {
      try {
        await reader?.cancel();
      } catch {}
      reader?.releaseLock();
      locked.current = false;
      setBusy(false);
    }
  }

  function chip(id: IntroPanel) {
    setMessages((current) => [
      ...current,
      { role: "user", content: panelLabel(id).title },
      { role: "assistant", content: intros[id], sources: [], panel: id },
    ]);
    options.onPanel(id, Date.now());
  }

  const openPanel = useEffectEvent((id: IntroPanel) => {
    options.onQuery();
    chip(id);
  });
  const submitQuery = useEffectEvent((question: string) => {
    options.onQuery();
    void submit(question, "default");
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const query = params.get("query");
    if (query === null) return;
    const question = query.trim();
    const normalized = question.toLowerCase();
    const id = (Object.keys(intros) as IntroPanel[]).find((id) => {
      return id === normalized || panelLabel(id).title.toLowerCase() === normalized;
    });
    if (id) openPanel(id);
    else if (question) submitQuery(question.slice(0, 500));
    const url = new URL(window.location.href);
    url.searchParams.delete("query");
    window.history.replaceState(window.history.state, "", url);
  }, []);

  function reset() {
    if (!locked.current) {
      setMessages([]);
      setInput("");
    }
  }

  return { messages, input, setInput, busy, count, submit, chip, scrollToMessage, reset };
}
