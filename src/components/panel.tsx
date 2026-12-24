"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { Download, ExternalLink, FileText, Mail, X } from "lucide-react";
import { profile, type Metric } from "@/content/profile";
import { panelLabel, type PanelId } from "@/content/sources";
import { GitHubMark, LinkedInMark } from "./icons";
import { MetricFigure } from "./metric-figure";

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
    <div className="my-6 divide-y divide-line">
      {items.map((metric, index) => (
        <div key={metric.label} className="py-3 first:pt-0 last:pb-0">
          <MetricFigure metric={metric} size={index === 0 ? "lg" : "sm"} />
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
        className="fixed inset-x-0 bottom-0 z-40 max-h-[85dvh] overflow-y-auto rounded-t-xl border-t
          border-line bg-surface p-6 lg:sticky lg:inset-x-auto lg:top-12 lg:bottom-auto lg:z-20
          lg:h-[calc(100dvh-3rem)] lg:max-h-none lg:w-[440px] lg:shrink-0 lg:rounded-none lg:border-t-0 lg:border-l"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="font-sans text-xs text-muted">{kind}{dates ? ` · ${dates}` : ""}</p>
          <button
            type="button"
            aria-label="Close panel"
            onClick={onClose}
            className="grid size-11 shrink-0 place-items-center rounded-md sm:size-8 text-muted hover:bg-accent-tint"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>
        <h2 ref={heading} tabIndex={-1} className="mt-3 mb-2 font-serif text-[26px] font-medium tracking-tight outline-none">
          {job?.role ?? title}
        </h2>
        {project && (
          <>
            <p className="font-serif text-[15px] text-muted">{project.summary}</p>
            <Metrics items={project.metrics} />
            <section className="my-6">
              <h3 className="mb-3 text-[13px] font-medium text-muted">Model card</h3>
              <dl className="divide-y divide-line overflow-hidden rounded-lg border border-line">
                {project.card.map((row) => (
                  <div key={row.label} className="grid grid-cols-[7rem_minmax(0,1fr)]">
                    <dt className="bg-[color-mix(in_srgb,var(--ink)_3%,transparent)] px-3 py-3 text-[13px] text-muted">
                      {row.label}
                    </dt>
                    <dd className="px-3 py-3 font-serif text-[15px]">{row.text}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <section className="my-6">
              <h3 className="mb-3 text-[13px] font-medium text-muted">Pipeline</h3>
              <ol className="space-y-3 border-l border-line pl-3">
                {project.pipeline.map((step, index) => (
                  <li key={step} className="grid grid-cols-[1.5rem_minmax(0,1fr)] items-baseline gap-2">
                    <span aria-hidden="true" className="text-[13px] text-muted">{index + 1}</span>
                    <span className="font-serif text-[15px]">{step}</span>
                  </li>
                ))}
              </ol>
            </section>
            <p className="text-[13px] text-muted">{project.stack.join(" · ")}</p>
            <div className="mt-5 flex flex-wrap gap-2 text-[12.5px]">
              {project.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-inverse px-4 py-2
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
                className="rounded-md border border-line px-4 py-2 disabled:opacity-40"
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
          <div className="mt-5 border-t border-line">
            {profile.projects.map((project) => (
              <button
                type="button"
                key={project.slug}
                onClick={() => onOpen(`projects/${project.slug}`)}
                className="block w-full border-b border-line py-4 text-left hover:bg-accent-tint"
              >
                <span className="block font-serif text-[17px] font-medium">{project.name}</span>
                <span className="mt-2 block"><MetricFigure metric={project.metrics[0]} /></span>
              </button>
            ))}
          </div>
        )}
        {id === "experience" && (
          <div className="mt-5 border-t border-line">
            {profile.experience.map((job) => (
              <button
                type="button"
                key={job.slug}
                onClick={() => onOpen(`experience/${job.slug}`)}
                className="block w-full border-b border-line py-4 text-left hover:bg-accent-tint"
              >
                <span className="block font-serif text-[17px] font-medium">{job.role}</span>
                <span className="mt-1 block text-[13px] text-muted">{job.org} · {job.dates}</span>
                <span className="mt-2 block"><MetricFigure metric={job.metrics[0]} /></span>
              </button>
            ))}
          </div>
        )}
        {id === "about" && (
          <>
            <div className="mt-5 space-y-4 font-serif text-[15px]">
              {profile.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <h3 className="mt-8 mb-4 text-[13px] font-medium text-muted">Education</h3>
            <div className="space-y-6 text-sm">
              {profile.education.map((school) => (
                <article key={school.school}>
                  <h4 className="font-serif text-base font-medium">{school.degree}</h4>
                  <p className="text-[13px] text-muted">{school.school}</p>
                  <p className="text-[13px] text-muted">{school.dates}</p>
                  {school.details.map((detail) => <p key={detail} className="mt-2 font-serif text-[15px] text-muted">{detail}</p>)}
                </article>
              ))}
            </div>
          </>
        )}
        {id === "skills" && (
          <div className="mt-5 border-t border-line">
            {profile.skills.map((group) => (
              <div key={group.name} className="border-b border-line py-4">
                <h3 className="mb-1 text-[13px] font-medium text-muted">{group.name}</h3>
                <p className="font-serif text-[15px]">{group.items.join(" · ")}</p>
              </div>
            ))}
          </div>
        )}
        {id === "resume" && (
          <div className="mt-5 flex flex-wrap items-center gap-3 border-y border-line py-4">
            <span className="grid size-11 shrink-0 place-items-center text-muted">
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
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md
                  bg-inverse px-5 text-inverse-ink no-underline"
              >
                Open<ExternalLink aria-hidden="true" size={16} />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <a
                href={profile.resumeUrl}
                download
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md
                  border border-line px-5 text-ink no-underline"
              >
                Download<Download aria-hidden="true" size={16} />
              </a>
            </div>
          </div>
        )}
        {id === "contact" && (
          <div className="mt-5 border-t border-line">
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
                className="flex min-h-11 items-center gap-3 border-b border-line py-4 text-ink no-underline hover:bg-accent-tint"
              >
                <Icon aria-hidden="true" className="size-5 shrink-0 text-muted" />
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
