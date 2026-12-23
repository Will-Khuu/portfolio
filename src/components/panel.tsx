"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { Download, ExternalLink, FileText, Mail, X } from "lucide-react";
import { profile, type Metric } from "@/content/profile";
import { panelLabel, type PanelId } from "@/content/sources";
import { GitHubMark, LinkedInMark } from "./icons";

const desktopQuery = "(min-width: 1024px)";

function subscribeDesktop(notify: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

function readDesktop() {
  return window.matchMedia(desktopQuery).matches;
}

export function useIsDesktop() {
  return useSyncExternalStore(subscribeDesktop, readDesktop, () => true);
}

function Metrics({ items }: { items: Metric[] }) {
  return (
    <div
      className="my-5 grid gap-2"
      style={{ gridTemplateColumns: `repeat(${Math.min(items.length, 3)}, minmax(0, 1fr))` }}
    >
      {items.map((metric) => (
        <div key={metric.label} className="glass rounded-xl p-3">
          <p className="text-xl font-semibold tracking-tight whitespace-nowrap text-accent sm:text-2xl">
            {metric.value}
          </p>
          <p className="mt-1 text-[11px] leading-snug text-muted">{metric.label}</p>
        </div>
      ))}
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="my-5 list-disc space-y-3 pl-5 text-sm">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

export function Panel({ id, onClose, onOpen, onAsk, canAsk, limitReached }: {
  id: PanelId;
  onClose(): void;
  onOpen(id: PanelId): void;
  onAsk(question: string): void;
  canAsk: boolean;
  limitReached: boolean;
}) {
  const isDesktop = useIsDesktop();
  const aside = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const { title, kind } = panelLabel(id);
  const project = profile.projects.find((project) => `projects/${project.slug}` === id);
  const job = profile.experience.find((job) => `experience/${job.slug}` === id);
  const dates = project?.dates ?? job?.dates;

  useEffect(() => {
    if (aside.current) aside.current.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
  }, [id]);

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <>
      <button
        type="button"
        aria-label="Close panel"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/40 lg:hidden"
      />
      <aside
        ref={aside}
        role={isDesktop ? undefined : "dialog"}
        aria-modal={isDesktop ? undefined : true}
        aria-label={title}
        className="fixed inset-x-0 bottom-0 z-40 max-h-[85dvh] overflow-y-auto rounded-t-2xl border-t
          border-line bg-surface p-6 lg:sticky lg:inset-x-auto lg:top-10 lg:bottom-auto lg:z-20
          lg:h-[calc(100dvh-2.5rem)] lg:max-h-none lg:w-[440px] lg:shrink-0 lg:rounded-none lg:border-t-0 lg:border-l"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-xs text-muted uppercase">{kind}{dates ? ` · ${dates}` : ""}</p>
          <button
            type="button"
            aria-label="Close panel"
            onClick={onClose}
            className="grid size-8 shrink-0 place-items-center rounded-full text-muted hover:bg-glass-strong"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>
        <h2 ref={heading} tabIndex={-1} className="mt-3 mb-2 text-2xl font-semibold tracking-tight outline-none">
          {job?.role ?? title}
        </h2>
        {project && (
          <>
            <p className="text-sm text-muted">{project.summary}</p>
            <Metrics items={project.metrics} />
            <div className="glass rounded-xl p-3.5">
              <h3 className="mb-3 font-mono text-[10.5px] tracking-wider text-muted uppercase">Pipeline</h3>
              <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
                {project.pipeline.map((step, index) => index === 0 ? (
                  <span key={step} className="rounded-lg border border-line bg-bg p-2">{step}</span>
                ) : (
                  <span key={step} className="inline-flex items-center gap-1.5">
                    <span aria-hidden="true" className="text-muted">→</span>
                    <span className="rounded-lg border border-line bg-bg p-2">{step}</span>
                  </span>
                ))}
              </div>
            </div>
            <Bullets items={project.bullets} />
            <ul className="flex flex-wrap gap-1.5 font-mono text-[11px] text-muted">
              {project.stack.map((item) => <li key={item} className="rounded-full border border-line px-2.5 py-1">
                {item}
              </li>)}
            </ul>
            <div className="mt-5 flex flex-wrap gap-2 text-[12.5px]">
              {project.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-inverse px-4 py-2
                    text-inverse-ink no-underline"
                >
                  {link.href.startsWith("https://github.com/") && <GitHubMark className="size-4" />}
                  {link.label}
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ))}
              <button
                type="button"
                disabled={!canAsk}
                title={limitReached ? "You've used all four questions" : undefined}
                onClick={() => onAsk(`Tell me about ${project.name}`)}
                className="rounded-full border border-line px-4 py-2 disabled:opacity-40"
              >
                Ask about this
              </button>
            </div>
          </>
        )}
        {job && (
          <>
            <p className="text-sm text-muted">{job.org} · {job.location}</p>
            <Metrics items={job.metrics} />
            <Bullets items={job.bullets} />
          </>
        )}
        {id === "projects" && (
          <div className="mt-5 space-y-3">
            {profile.projects.map((project) => (
              <button
                type="button"
                key={project.slug}
                onClick={() => onOpen(`projects/${project.slug}`)}
                className="glass block w-full rounded-xl p-4 text-left hover:bg-glass-strong"
              >
                <span className="block text-sm font-semibold">{project.name}</span>
                <span className="mt-2 block text-xs text-muted">
                  <span className="font-semibold text-accent">{project.metrics[0].value}</span>
                  {" "}{project.metrics[0].label}
                </span>
              </button>
            ))}
          </div>
        )}
        {id === "experience" && (
          <div className="mt-5 space-y-3">
            {profile.experience.map((job) => (
              <button
                type="button"
                key={job.slug}
                onClick={() => onOpen(`experience/${job.slug}`)}
                className="glass block w-full rounded-xl p-4 text-left hover:bg-glass-strong"
              >
                <span className="block text-sm font-semibold">{job.role} · {job.org}</span>
                <span className="mt-1 block text-xs text-muted">{job.dates}</span>
                <span className="mt-2 block text-xs text-muted">
                  <span className="font-semibold text-accent">{job.metrics[0].value}</span>
                  {" "}{job.metrics[0].label}
                </span>
              </button>
            ))}
          </div>
        )}
        {id === "about" && (
          <>
            <div className="mt-5 space-y-4 text-sm">
              {profile.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <h3 className="mt-8 mb-4 font-semibold">Education</h3>
            <div className="space-y-6 text-sm">
              {profile.education.map((school) => (
                <article key={school.school}>
                  <h4 className="font-semibold">{school.school}</h4>
                  <p>{school.degree}</p>
                  <p className="mt-1 text-xs text-muted">{school.dates}</p>
                  {school.details.map((detail) => <p key={detail} className="mt-2 text-muted">{detail}</p>)}
                </article>
              ))}
            </div>
          </>
        )}
        {id === "skills" && (
          <div className="mt-5 space-y-6">
            {profile.skills.map((group) => (
              <div key={group.name}>
                <h3 className="mb-2 text-[15px] font-semibold">{group.name}</h3>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <li key={item} className="rounded-full border border-line px-3 py-1 text-sm">{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
        {id === "resume" && (
          <div className="glass mt-5 flex flex-wrap items-center gap-3 rounded-xl p-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-tint text-accent">
              <FileText aria-hidden="true" size={24} />
            </span>
            <div className="min-w-0 flex-1 basis-40">
              <p className="text-sm font-medium break-all">William_Khuu_resume.pdf</p>
              <p className="text-sm text-muted">PDF, 1 page</p>
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full
                  bg-inverse px-5 text-inverse-ink no-underline"
              >
                Open<ExternalLink aria-hidden="true" size={16} />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <a
                href={profile.resumeUrl}
                download
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full
                  border border-line px-5 text-ink no-underline"
              >
                Download<Download aria-hidden="true" size={16} />
              </a>
            </div>
          </div>
        )}
        {id === "contact" && (
          <div className="mt-5 space-y-3">
            {[
              { href: `mailto:${profile.email}`, label: profile.email, Icon: Mail, external: false },
              { ...profile.links.linkedin, Icon: LinkedInMark, external: true },
              { ...profile.links.github, Icon: GitHubMark, external: true },
            ].map(({ href, label, Icon, external }) => (
              <a
                key={href}
                href={href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                className="glass flex items-center gap-3 rounded-xl p-4 text-ink no-underline hover:bg-glass-strong"
              >
                <Icon aria-hidden="true" className="size-5 shrink-0 text-accent" />
                <span className="min-w-0 flex-1 text-sm break-words">{label}</span>
                {external && (
                  <>
                    <ExternalLink aria-hidden="true" className="size-4 shrink-0 text-muted" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </>
                )}
              </a>
            ))}
          </div>
        )}
      </aside>
    </>
  );
}
