import { ExternalLink, Download, FileText, Mail } from "lucide-react";
import { profile } from "@/content/profile";
import type { Section } from "@/content/sections";
import { GitHubMark, LinkedInMark } from "./icons";

const tile = "rounded-2xl border border-hairline p-5";
const heading = "font-display font-semibold";
function Bullets({ items }: { items: string[] }) {
  return <ul className="mt-4 list-disc space-y-2 pl-5">{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

export function Card({ section }: { section: Section }) {
  return <section aria-label={section}>
    <h2 className="sr-only">{section}</h2>
    {section === "Projects" && <div className="grid items-start gap-4 sm:grid-cols-2">{profile.projects.map(project => <details key={project.slug} className={`group ${tile}`}>
      <summary>
        <div className="flex items-start justify-between gap-3"><h3 className={`${heading} text-[17px]`}>{project.name}</h3><svg aria-hidden="true" viewBox="0 0 16 16" className="mt-1 size-4 shrink-0 group-open:rotate-180 motion-safe:transition-transform" fill="none" stroke="currentColor"><path d="m4 6 4 4 4-4" /></svg></div>
        <p className="mt-1 text-[13px] text-slate">{project.dates}</p>
        <p className="mt-3 text-[15px] text-slate">{project.summary}</p>
        <p className="mt-3 text-sm font-medium text-accent">{project.highlight}</p>
        <span className="mt-4 flex flex-wrap gap-1.5">{project.stack.map(item => <span key={item} className="rounded-full bg-accent-tint px-2.5 py-0.5 text-xs text-ink">{item}</span>)}</span>
      </summary>
      <div className="text-sm"><Bullets items={project.bullets} /></div>
      {project.links.map(link => <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm"><GitHubMark />{link.label}<ExternalLink aria-hidden="true" size={14} /><span className="sr-only">(opens in a new tab)</span></a>)}
    </details>)}</div>}
    {section === "Experience" && <ol className="ml-1 border-l border-hairline">{profile.experience.map(role => <li key={role.role} className="relative pb-8 pl-6 last:pb-0">
      <span className="absolute top-2 -left-[5px] size-[9px] rounded-full bg-accent" />
      <h3 className={heading}>{role.role}</h3><p className="text-sm text-slate">{role.org}, {role.location}</p><p className="text-sm text-slate">{role.dates}</p><div className="text-[15px]"><Bullets items={role.bullets} /></div>
    </li>)}</ol>}
    {section === "Skills" && <div className="space-y-6">{profile.skills.map(group => <div key={group.name}><h3 className={`${heading} mb-2 text-[15px]`}>{group.name}</h3><ul className="flex flex-wrap gap-2">{group.items.map(item => <li key={item} className="rounded-full border border-hairline px-3 py-1 text-sm">{item}</li>)}</ul></div>)}</div>}
    {section === "Resume" && <div className={`${tile} flex flex-wrap items-center gap-3`}>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent-tint text-accent"><FileText aria-hidden="true" size={24} /></span>
      <div className="min-w-0 flex-1 basis-40"><p className="break-all text-sm font-medium">William_Khuu_resume.pdf</p><p className="text-sm text-slate">PDF, 1 page</p></div>
      <div className="flex gap-2 max-sm:w-full"><a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-5 max-sm:flex-1 text-sm text-paper no-underline">Open<ExternalLink aria-hidden="true" size={16} /><span className="sr-only">(opens in a new tab)</span></a><a href={profile.resumeUrl} download className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-hairline px-5 max-sm:flex-1 text-sm text-ink no-underline">Download<Download aria-hidden="true" size={16} /></a></div>
    </div>}
    {section === "Contact" && <div className="space-y-3">{[
      { href: `mailto:${profile.email}`, label: profile.email, Icon: Mail, external: false },
      { ...profile.links.linkedin, Icon: LinkedInMark, external: true },
      { ...profile.links.github, Icon: GitHubMark, external: true },
    ].map(({ href, label, Icon, external }) => <a key={href} href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} className="flex items-center gap-3 rounded-2xl border border-hairline p-4 text-ink no-underline hover:border-ink/20"><Icon aria-hidden="true" className="size-5 shrink-0 text-accent" /><span className="min-w-0 flex-1 break-words text-sm">{label}</span>{external && <><ExternalLink aria-hidden="true" className="size-4 shrink-0 text-slate" /><span className="sr-only">(opens in a new tab)</span></>}</a>)}</div>}
    {section === "Me" && <>
      <div className="space-y-4">{profile.about.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
      <h3 className={`${heading} mt-8 mb-4`}>Education</h3>
      <div className="space-y-6">{profile.education.map(school => <article key={school.school}><div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-5"><div><h4 className="font-semibold">{school.school}</h4><p>{school.degree}</p></div><p className="shrink-0 text-sm text-slate sm:text-right">{school.dates}</p></div>{school.details.map(detail => <p key={detail} className="mt-2 text-sm text-slate">{detail}</p>)}</article>)}</div>
    </>}
  </section>;
}
