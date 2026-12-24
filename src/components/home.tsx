"use client";

import { useEffect, useId, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { intros, profile, suggestions } from "@/content/profile";
import { panelLabel, type IntroPanel, type PanelId } from "@/content/sources";
import { type Mode } from "@/lib/chat-guards";
import { stripMarkdown } from "@/lib/history";
import { Composer } from "./composer";
import { Dock } from "./dock";
import { MenuBar } from "./menu-bar";
import { Orb } from "./orb";
import { Panel, useIsDesktop } from "./panel";
import { useChat } from "./use-chat";
import { ProjectRow, SectionHeading } from "./project-row";
import { WorkView } from "./work-view";

export type View = "ask" | "work";

const cannedReplies: string[] = Object.values(intros);
const landingPlaceholders = ["What's the project you're proudest of?", ...suggestions];
const selectedProjects = ["yelp-recommender", "activity-recognition", "review-triage"].flatMap((slug) => {
  const project = profile.projects.find((project) => project.slug === slug);
  return project ? [project] : [];
});

export function Home({ initialView }: { initialView: View }) {
  const [view, setView] = useState<View>(initialView);
  const [mode, setMode] = useState<Mode>("recruiter");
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
  });
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  useEffect(() => {
    if (!landing || panel !== null || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setPlaceholderIndex((index) => index + 1), 3000);
    return () => window.clearInterval(timer);
  }, [landing, panel]);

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

  function goHome() {
    choosePanel(null);
    chat.reset();
    setHasStarted(true);
    showView("ask");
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
      placeholder={landing ? landingPlaceholders[placeholderIndex % landingPlaceholders.length] : "Ask a follow-up…"}
      size={landing ? "lg" : "md"}
      describedBy={noteId}
    />
  );

  const suggestionRow = limitReached ? null : (
    <div className="flex flex-wrap gap-x-4 gap-y-1">
      {unaskedSuggestions.slice(0, 3).map((text) => (
        <button
          type="button"
          key={text}
          disabled={chat.busy}
          onClick={() => submit(text)}
          className="inline-flex min-h-11 items-center text-left font-sans text-[13px] text-muted
            underline-offset-[3px] hover:text-ink hover:underline disabled:opacity-40 sm:min-h-0"
        >
          {text}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <MenuBar
        view={view}
        onChange={showView}
        onOpen={openIntro}
        onHome={goHome}
        homeDisabled={chat.busy}
        inert={sheetOpen}
      />
      <div className="flex min-h-[calc(100dvh-3rem)] items-start">
        {view === "work" ? (
          <WorkView onOpen={choosePanel} onAsk={() => showView("ask")} inert={sheetOpen} />
        ) : landing ? (
          <main
            inert={sheetOpen}
            className="@container min-h-[calc(100dvh-3rem)] min-w-0 flex-1 px-5 pt-16
              pb-[calc(8rem+env(safe-area-inset-bottom))] sm:px-8 sm:pt-24"
          >
            <div className="mx-auto w-full max-w-[60rem]">
              <div className={arrive}><Orb size={88} /></div>
              <h1
                style={{ animationDelay: "60ms" }}
                className={`mt-6 font-serif text-[clamp(2.75rem,7vw,4.25rem)] leading-none font-medium tracking-[-0.02em] ${arrive}`}
              >
                {profile.name}
              </h1>
              <p
                id={noteId}
                style={{ animationDelay: "120ms" }}
                className={`mt-4 font-serif text-[21px] text-muted ${arrive}`}
              >
                Data science, product, AI · MS Applied Data Science, USC
              </p>
              <div
                style={{ animationDelay: "180ms" }}
                className={`mt-10 grid lg:grid-cols-[1fr_17rem] lg:gap-14 ${arrive}`}
              >
                <div className="min-w-0">
                  {composer}
                  <nav aria-label="Profile sections" className="mt-4 flex flex-wrap gap-5">
                    {(["projects", "experience", "resume"] as const).map((id) => (
                      <button
                        type="button"
                        key={id}
                        onClick={() => openIntro(id)}
                        className="inline-flex min-h-11 items-center text-[14px] text-ink underline
                          decoration-line underline-offset-[3px] hover:decoration-current sm:min-h-0"
                      >
                        {panelLabel(id).title}
                      </button>
                    ))}
                  </nav>
                </div>
                <aside className="mt-8 space-y-4 border-l border-line pl-5 font-serif text-[15px] text-muted lg:mt-0">
                  <p><strong className="font-semibold text-ink">William AI</strong> answers from my resume and project write-ups, and links to where each answer comes from.</p>
                  <p>Every number on this site opens the project or job it came from.</p>
                </aside>
              </div>
              <section aria-labelledby="selected-work-heading" className="mt-24">
                <SectionHeading id="selected-work-heading">Selected work, each result shown against its baseline</SectionHeading>
                {selectedProjects.map((project) => (
                  <ProjectRow key={project.slug} project={project} onOpen={choosePanel} />
                ))}
                <p className="mt-3 font-serif text-xs text-muted italic">
                  Each bar starts at zero and the tick marks the baseline. Blue is how far I beat it; an empty box is how far short I fell.
                </p>
                <button
                  type="button"
                  onClick={() => showView("work")}
                  className="mt-4 inline-flex min-h-11 items-center text-[15px] underline decoration-line
                    underline-offset-[3px] hover:decoration-current sm:min-h-0"
                >
                  See all work →
                </button>
              </section>
            </div>
          </main>
        ) : (
          <main inert={sheetOpen} className="min-w-0 flex-1 px-5">
            <div className="mx-auto flex min-h-[calc(100dvh-3rem)] w-full max-w-[46rem] flex-col">
              <div className="sticky top-12 z-10 flex items-center justify-between gap-3 border-b border-line bg-bg py-5">
                <h1 className="font-sans text-[14px] font-semibold">William AI</h1>
                <button
                  type="button"
                  disabled={chat.busy}
                  onClick={() => {
                    setHasStarted(true);
                    chat.reset();
                    choosePanel(null);
                  }}
                  className="inline-flex min-h-11 items-center gap-1.5 text-[13px] text-muted disabled:opacity-40 sm:min-h-0"
                >
                  <RotateCcw aria-hidden="true" size={14} />Start over
                </button>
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
                          className="max-w-[85%] rounded-lg border border-line bg-surface px-4 py-2.5
                            font-sans text-[15px] break-words whitespace-pre-wrap"
                        >
                          {message.content}
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-start gap-3">
                        <div className="shrink-0"><Orb size={28} /></div>
                        <div className="min-w-0 flex-1">
                          <div className="font-serif text-[17px] leading-relaxed break-words whitespace-pre-wrap text-ink">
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
                          {message.panel && (() => {
                            const id = message.panel;
                            const label = panelLabel(id);
                            return (
                              <button
                                type="button"
                                onClick={() => choosePanel(id)}
                                className="mt-3 block border-l-2 border-accent py-1 pl-3 text-left font-sans text-[13px]"
                              >
                                <span className="text-muted">Source </span>
                                <span className="font-medium text-ink">{label.title}</span>
                                <span className="text-muted"> · {label.kind} →</span>
                              </button>
                            );
                          })()}
                          {index === chat.messages.length - 1 && !chat.busy && !limitReached && mode !== "deep" && !cannedReplies.includes(message.content) && (
                            <button
                              type="button"
                              onClick={() => {
                                setMode("deep");
                                void chat.submit("Can you go into the technical details?", "deep");
                              }}
                              className="mt-3 inline-flex min-h-11 items-center font-sans text-[13px] text-muted hover:text-ink sm:min-h-0"
                            >
                              More technical ↓
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </section>
              <footer className="sticky bottom-0 border-t border-line bg-bg pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
                {suggestionRow && <div className="mb-3">{suggestionRow}</div>}
                {composer}
                <p id={noteId} className="sr-only">William AI is an AI version of me that answers from my resume and project write-ups.</p>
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
      {showDock && <Dock onOpen={choosePanel} inert={sheetOpen} />}
    </>
  );
}
