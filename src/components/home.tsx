"use client";

import { useId, useState } from "react";
import { ArrowUp, RotateCcw, User, FolderCode, Briefcase, Wrench, FileText, Mail } from "lucide-react";
import { sections, type Section } from "@/content/sections";
import { profile } from "@/content/profile";
import { Card } from "./cards";
import { useChat } from "./use-chat";
import { ThemeToggle } from "./theme-toggle";

const icons = { Me: User, Projects: FolderCode, Experience: Briefcase, Skills: Wrench, Resume: FileText, Contact: Mail };

function Avatar({ className }: { className: string }) {
  return <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-full bg-accent-tint font-bold text-accent ${className}`}>WK</span>;
}

function Chips({ onSelect, landing }: { onSelect: (section: Section) => void; landing: boolean }) {
  return <nav aria-label="Profile sections" className={`flex gap-2 p-1 ${landing ? "flex-wrap justify-center" : "hide-scrollbar overflow-x-auto"}`}>
    {sections.map(section => { const Icon = icons[section]; return <button key={section} onClick={() => onSelect(section)} className="flex h-10 shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm text-muted hover:border-ink/20 hover:text-ink"><Icon aria-hidden="true" size={16} />{section}</button>; })}
  </nav>;
}

export function Home() {
  const chat = useChat();
  const noteId = useId();
  const [hasStarted, setHasStarted] = useState(false);
  const landing = chat.messages.length === 0;
  const arrive = !hasStarted ? "motion-safe:animate-arrive" : "";
  const themeToggle = <div className="fixed top-4 right-4 z-20"><ThemeToggle /></div>;
  const input = chat.count >= 4 ? <p>That&apos;s all the questions for now. Email me at <a href={`mailto:${profile.email}`}>{profile.email}</a>.</p> : <form onSubmit={event => { event.preventDefault(); setHasStarted(true); void chat.submit(chat.input); }} className="input-pill flex h-14 w-full items-center gap-2 rounded-full border border-line bg-surface p-2 pl-5">
    <input aria-label="Ask a question" aria-describedby={noteId} maxLength={500} placeholder="Ask me anything about my work" value={chat.input} onChange={event => chat.setInput(event.target.value)} disabled={chat.busy} className="min-w-0 flex-1 rounded-full text-sm placeholder:text-muted" />
    <button type="submit" aria-label="Send question" disabled={chat.busy || !chat.input.trim()} className="flex size-10 shrink-0 items-center justify-center rounded-full bg-inverse text-inverse-ink disabled:opacity-40"><ArrowUp aria-hidden="true" size={20} /></button>
  </form>;
  const chips = <Chips landing={landing} onSelect={section => { setHasStarted(true); chat.chip(section); }} />;
  const note = <p id={noteId} className={landing ? "text-[13px] text-muted" : "sr-only"}>This is an AI version of me. It answers from my resume.</p>;
  if (landing) return <main className="flex min-h-dvh items-center justify-center px-5 py-12">
    {themeToggle}
    <div className="flex w-full max-w-[44rem] flex-col items-center gap-6 text-center">
      <div className={arrive}><Avatar className="size-[88px] text-[32px]" /></div>
      <p style={{ animationDelay: "60ms" }} className={`text-xl font-medium text-muted ${arrive}`}>Hi, I&apos;m William</p>
      <h1 style={{ animationDelay: "120ms" }} className={`max-w-[18ch] text-balance text-[clamp(2.25rem,6vw,3.75rem)] leading-[1.05] font-bold tracking-[-0.03em] ${arrive}`}>I build ML and AI tools that make people more productive.</h1>
      <div style={{ animationDelay: "180ms" }} className={`mt-3 w-full ${arrive}`}>{input}</div>
      <div style={{ animationDelay: "240ms" }} className={arrive}>{chips}</div>
      {note}
    </div>
  </main>;
  return <main>
    {themeToggle}
    <header className="sticky top-0 z-10 border-b border-line bg-surface px-5">
      <div className="mx-auto flex max-w-[44rem] items-center justify-between gap-4 py-4"><div className="flex items-center gap-3"><Avatar className="size-8 text-xs" /><h1 className="font-semibold">William Khuu</h1></div><button disabled={chat.busy} onClick={() => { setHasStarted(true); chat.reset(); }} className="flex items-center gap-2 text-sm text-muted disabled:opacity-40"><RotateCcw aria-hidden="true" size={15} />Start over</button></div>
    </header>
    <section aria-label="Conversation" aria-live="polite" className="mx-auto max-w-[44rem] space-y-8 px-5 pt-8 pb-64">
      {chat.messages.map((message, index) => <div key={index} ref={message.role === "user" ? chat.scrollToMessage : undefined} className="scroll-mt-24">
        {message.role === "user" ? <div className="flex justify-end"><p className="max-w-[80%] rounded-2xl bg-accent-tint px-4 py-3 whitespace-pre-wrap break-words">{message.content}</p></div> : <>
          <div className="flex items-start gap-3"><Avatar className="size-7 text-[10px]" /><div className="min-w-0 flex-1 whitespace-pre-wrap break-words">{message.content || (chat.busy && <span role="status" aria-label="Loading" className="flex h-7 items-center gap-1.5">{[0, 1, 2].map(dot => <span key={dot} style={{ animationDelay: `${dot * 150}ms` }} className="size-1.5 rounded-full bg-muted motion-safe:animate-pulse" />)}</span>)}</div></div>
          {message.card && <div className="mt-5"><Card section={message.card} /></div>}
        </>}
      </div>)}
    </section>
    <footer className="fixed inset-x-0 bottom-0 border-t border-line bg-surface px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]"><div className="mx-auto max-w-[44rem] space-y-3">{chips}{input}{note}</div></footer>
  </main>;
}
