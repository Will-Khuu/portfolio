"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Briefcase, FileText, FolderCode, Mail, RotateCcw, User, Wrench } from "lucide-react";
import { profile, suggestions } from "@/content/profile";
import { panelLabel, type IntroPanel, type PanelId } from "@/content/sources";
import { modes, type Mode } from "@/lib/chat-guards";
import { stripMarkdown } from "@/lib/history";
import { Composer } from "./composer";
import { Dock } from "./dock";
import { MenuBar } from "./menu-bar";
import { Orb } from "./orb";
import { Panel, useIsDesktop } from "./panel";
import { useChat } from "./use-chat";
import { ViewSwitch, type View } from "./view-switch";
import { WorkView } from "./work-view";

const icons = {
  about: User, projects: FolderCode, experience: Briefcase, skills: Wrench, resume: FileText, contact: Mail,
};
const quickPanels: IntroPanel[] = ["projects", "experience", "skills", "resume", "contact"];
const modeLabels: Record<Mode, string> = { default: "William-1", deep: "Deep dive", recruiter: "Recruiter" };
const featured = profile.featured.map((id) => {
  if (id.startsWith("projects/")) return profile.projects.find((project) => `projects/${project.slug}` === id);
  return profile.experience.find((job) => `experience/${job.slug}` === id);
});

export function Home({ initialView }: { initialView: View }) {
  const [view, setView] = useState<View>(initialView);
  const [mode, setMode] = useState<Mode>("default");
  const [panel, setPanel] = useState<PanelId | null>(null);
  const panelOpener = useRef<HTMLElement | null>(null);
  const panelRef = useRef<PanelId | null>(panel);
  const [hasStarted, setHasStarted] = useState(false);
  const lastVisitorPanelAt = useRef(0);
  const isDesktop = useIsDesktop();
  const sheetOpen = panel !== null && !isDesktop;
  const chat = useChat({
    onQuery() {
      showView("ask");
    },
    onPanel(id, askedAt) {
      if (lastVisitorPanelAt.current > askedAt) return;
      if (panelRef.current === null) {
        const activeElement = document.activeElement;
        panelOpener.current = activeElement instanceof HTMLElement ? activeElement : null;
      }
      panelRef.current = id;
      setPanel(id);
    },
  });
  const noteId = useId();
  const landing = chat.messages.length === 0;
  const showDock = view === "work" || landing;
  const arrive = !hasStarted ? "motion-safe:animate-arrive" : "";
  const limitReached = chat.count >= 4;
  const canAsk = !chat.busy && !limitReached;
  const loadingIndex = chat.busy ? chat.messages.length - 1 : -1;
  const unaskedSuggestions = suggestions.filter((text) => {
    return !chat.messages.some((message) => message.role === "user" && message.content === text);
  }).slice(0, 3);

  useEffect(() => {
    function restoreView() {
      const params = new URLSearchParams(window.location.search);
      setView(params.get("view") === "work" ? "work" : "ask");
    }
    window.addEventListener("popstate", restoreView);
    return () => window.removeEventListener("popstate", restoreView);
  }, []);

  useEffect(() => {
    const opener = panelOpener.current;
    const shouldRestore = panel === null && opener !== null;
    if (!shouldRestore) return;
    if (document.contains(opener)) opener.focus({ preventScroll: true });
    panelOpener.current = null;
  }, [panel]);

  function showView(next: View) {
    setView(next);
    const url = new URL(window.location.href);
    if ((url.searchParams.get("view") === "work") === (next === "work")) return;
    if (next === "work") url.searchParams.set("view", "work");
    else url.searchParams.delete("view");
    window.history.pushState(window.history.state, "", url);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function submit(text: string) {
    showView("ask");
    setHasStarted(true);
    void chat.submit(text, mode);
  }

  function openIntro(id: IntroPanel) {
    setHasStarted(true);
    choosePanel(id);
    if (view === "ask") chat.chip(id);
  }

  function choosePanel(id: PanelId | null) {
    const opening = id !== null && panelRef.current === null;
    if (opening) {
      const activeElement = document.activeElement;
      panelOpener.current = activeElement instanceof HTMLElement ? activeElement : null;
    }
    panelRef.current = id;
    setPanel(id);
    lastVisitorPanelAt.current = Date.now();
  }

  const limitNote = (
    <p className="text-sm text-muted">
      That&apos;s all the questions for now. Email me at <a href={`mailto:${profile.email}`}>{profile.email}</a>.
    </p>
  );
  const composer = limitReached ? limitNote : (
    <Composer
      value={chat.input}
      onChange={chat.setInput}
      onSubmit={() => submit(chat.input)}
      disabled={chat.busy}
      placeholder={landing ? "What's the project you're proudest of?" : "Ask a follow-up…"}
      mode={mode}
      onMode={setMode}
      showModePicker={landing}
      describedBy={noteId}
    />
  );

  return (
    <>
      <MenuBar view={view} onChange={showView} onOpen={openIntro} inert={sheetOpen} />
      <div className="flex min-h-[calc(100dvh-2.5rem)] items-start">
        {view === "work" ? (
          <WorkView onOpen={choosePanel} onAsk={() => showView("ask")} inert={sheetOpen} />
        ) : landing ? (
          <main
            inert={sheetOpen}
            className="flex min-h-[calc(100dvh-2.5rem)] min-w-0 flex-1 items-center justify-center px-5 pt-12
              pb-[calc(8rem+env(safe-area-inset-bottom))]"
          >
            <div className="flex w-full max-w-[44rem] flex-col items-center gap-[22px] text-center">
              <ViewSwitch view="ask" onChange={showView} />
              <div className={arrive}><Orb size={96} glow /></div>
              <h1
                style={{ animationDelay: "60ms" }}
                className={`text-[clamp(2.75rem,7vw,4.5rem)] leading-none font-semibold tracking-[-0.04em] ${arrive}`}
              >
                William AI<span className="cursor" aria-hidden="true" />
              </h1>
              <p
                id={noteId}
                style={{ animationDelay: "120ms" }}
                className={`text-[15px] text-muted ${arrive}`}
              >
                Data science and product · USC &apos;27 · answers only from my resume and projects
              </p>
              <div style={{ animationDelay: "180ms" }} className={`w-full ${arrive}`}>{composer}</div>
              <nav
                aria-label="Profile sections"
                style={{ animationDelay: "240ms" }}
                className={`flex flex-wrap justify-center gap-1 ${arrive}`}
              >
                {quickPanels.map((id) => (
                  <button
                    type="button"
                    key={id}
                    onClick={() => openIntro(id)}
                    className="glass rounded-[10px] px-3.5 py-2 text-[13px] hover:bg-glass-strong"
                  >
                    {panelLabel(id).title}
                  </button>
                ))}
              </nav>
              <div
                style={{ animationDelay: "300ms" }}
                className={`mt-5 grid w-full gap-6 sm:grid-cols-3 ${arrive}`}
              >
                {featured.map((item) => item && (
                  <div key={item.slug}>
                    <p className="text-xl font-semibold text-accent">{item.metrics[0].value}</p>
                    <p className="text-[12.5px] text-muted">{item.metrics[0].label} · {item.shortName}</p>
                  </div>
                ))}
              </div>
            </div>
            <p className="fixed bottom-6 left-[22px] hidden text-xs text-muted lg:block">
              William-1 is an AI version of me.<br />My resume and project write-ups are the source of truth.
            </p>
          </main>
        ) : (
          <main inert={sheetOpen} className="min-w-0 flex-1 px-5">
            <div className="mx-auto flex min-h-[calc(100dvh-2.5rem)] w-full max-w-[46rem] flex-col">
              <div
                className="sticky top-10 z-10 flex flex-wrap items-center justify-between gap-3
                  bg-bg/80 py-5 backdrop-blur"
              >
                <h1 className="text-sm font-semibold">
                  William-1 <span className="hidden text-[12.5px] font-normal text-muted xl:inline">
                    · answers from my resume and projects
                  </span>
                </h1>
                <div className="flex items-center gap-3">
                  <div
                    role="radiogroup"
                    aria-label="Answer style"
                    className="glass flex gap-0.5 rounded-[10px] p-[3px] text-xs"
                  >
                    {modes.map((value) => (
                      <button
                        type="button"
                        key={value}
                        role="radio"
                        aria-checked={mode === value}
                        onClick={() => setMode(value)}
                        className={`rounded-[7px] px-2.5 py-1 ${
                          mode === value ? "bg-glass-strong text-ink" : "text-muted"
                        }`}
                      >
                        {modeLabels[value]}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    disabled={chat.busy}
                    onClick={() => {
                      setHasStarted(true);
                      chat.reset();
                      choosePanel(null);
                    }}
                    className="flex items-center gap-1.5 text-xs text-muted disabled:opacity-40"
                  >
                    <RotateCcw aria-hidden="true" size={14} />Start over
                  </button>
                </div>
              </div>
              <section aria-label="Conversation" aria-live="polite" className="flex-1 space-y-7 pt-2 pb-8">
                {chat.messages.map((message, index) => (
                  <div
                    key={index}
                    ref={message.role === "user" ? chat.scrollToMessage : undefined}
                    className="scroll-mt-40"
                  >
                    {message.role === "user" ? (
                      <div className="flex justify-end">
                        <p
                          className="max-w-[85%] rounded-2xl bg-glass-strong px-4 py-2.5
                            text-[15px] break-words whitespace-pre-wrap"
                        >
                          {message.content}
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-start gap-3">
                        <div className="shrink-0"><Orb size={28} /></div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[15px] leading-relaxed break-words whitespace-pre-wrap">
                            {message.content ? stripMarkdown(message.content) : (index === loadingIndex && (
                              <span role="status" aria-label="Loading" className="flex h-7 items-center gap-1.5">
                                {[0, 1, 2].map((dot) => (
                                  <span
                                    key={dot}
                                    style={{ animationDelay: `${dot * 150}ms` }}
                                    className="size-1.5 rounded-full bg-muted motion-safe:animate-pulse"
                                  />
                                ))}
                              </span>
                            ))}
                          </div>
                          {message.sources.length > 0 && (
                            <div className="mt-3 flex flex-wrap items-center gap-1.5 font-mono text-[11.5px] text-muted">
                              <span>sources</span>
                              {message.sources.map((id) => (
                                <button
                                  type="button"
                                  key={id}
                                  onClick={() => choosePanel(id)}
                                  className="max-w-full rounded-md border border-line px-2 py-0.5 break-all hover:text-ink"
                                >
                                  {id}
                                </button>
                              ))}
                            </div>
                          )}
                          {message.panel && (() => {
                            const id = message.panel;
                            const label = panelLabel(id);
                            const Icon = icons[id as IntroPanel] ?? (id.startsWith("projects/") ? FolderCode : Briefcase);
                            return (
                              <button
                                type="button"
                                onClick={() => choosePanel(id)}
                                className="glass mt-3 flex w-full max-w-sm items-center gap-3 rounded-xl
                                  px-3.5 py-3 text-left hover:bg-glass-strong"
                              >
                                <span className="grid size-[34px] shrink-0 place-items-center rounded-lg bg-glass-strong">
                                  <Icon aria-hidden="true" size={18} />
                                </span>
                                <span>
                                  <span className="block text-[13.5px] font-semibold">{label.title}</span>
                                  <span className="block text-[11.5px] text-muted">{label.kind} · open in panel</span>
                                </span>
                              </button>
                            );
                          })()}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </section>
              <footer className="sticky bottom-0 bg-bg/80 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur">
                {!limitReached && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {unaskedSuggestions.map((text) => (
                      <button
                        type="button"
                        key={text}
                        disabled={chat.busy}
                        onClick={() => submit(text)}
                        className="rounded-full border border-line px-3 py-1.5 text-[12.5px]
                          text-muted hover:text-ink disabled:opacity-40"
                      >
                        {text}
                      </button>
                    ))}
                  </div>
                )}
                {composer}
                <p id={noteId} className="sr-only">William-1 is an AI version of me. My resume and project write-ups are the source of truth.</p>
              </footer>
            </div>
          </main>
        )}
        {panel && (
          <Panel
            id={panel}
            onClose={() => choosePanel(null)}
            onOpen={choosePanel}
            onAsk={submit}
            canAsk={canAsk}
            limitReached={limitReached}
          />
        )}
      </div>
      {showDock && <Dock view={view} onChange={showView} onOpen={choosePanel} inert={sheetOpen} />}
    </>
  );
}
