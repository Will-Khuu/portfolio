import { useId } from "react";
import { profile } from "@/content/profile";

export const sections = ["Me", "Projects", "Experience", "Skills", "Resume", "Contact"] as const;
export type Section = typeof sections[number];

export function Card({ section }: { section: Section }) {
  const headingId = useId();
  return <>
        <h2 id={headingId} className="mb-6 text-xl font-semibold tracking-tight text-zinc-950">{section}</h2>
        {section === "Me" && (
          <>
            <div className="space-y-4">{profile.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
            <h3 className="mb-5 mt-9 font-semibold text-zinc-950">Education</h3>
            <div className="space-y-6">
              {profile.education.map((education) => (
                <article key={education.school}>
                  <h4 className="font-medium text-zinc-950">{education.school}</h4>
                  <p>{education.degree}</p>
                  <p className="mt-1 text-sm text-zinc-500">{education.dates}</p>
                  {education.details.length > 0 && <ul className="mt-3 list-disc space-y-2 pl-5">{education.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>}
                </article>
              ))}
            </div>
          </>
        )}
        {section === "Projects" && <div className="space-y-9">{profile.projects.map((project) => (
          <article key={project.slug}>
            <h3 className="font-semibold text-zinc-950">{project.name}</h3>
            <p className="mt-1 text-sm text-zinc-500">{project.dates}</p>
            <p className="mt-3">{project.summary}</p>
            <p className="mt-2 text-sm text-zinc-500">{project.stack.join(" · ")}</p>
            <ul className="mt-4 list-disc space-y-2 pl-5">{project.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
            <div className="mt-4 flex flex-wrap gap-4">{project.links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}</div>
          </article>
        ))}</div>}
        {section === "Experience" && <div className="space-y-9">{profile.experience.map((experience) => (
          <article key={`${experience.org}-${experience.role}`}>
            <h3 className="font-semibold text-zinc-950">{experience.role}</h3>
            <p>{experience.org}</p>
            <p className="mt-1 text-sm text-zinc-500">{experience.dates}</p>
            <ul className="mt-4 list-disc space-y-2 pl-5">{experience.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
          </article>
        ))}</div>}
        {section === "Skills" && <div className="space-y-6">{profile.skills.map((group) => (
          <div key={group.name}>
            <h3 className="mb-2 font-semibold text-zinc-950">{group.name}</h3>
            <ul className="flex flex-wrap gap-x-4 gap-y-1">{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        ))}</div>}
        {section === "Resume" && <>
          <p>View my resume as a PDF.</p>
          <a className="mt-5 inline-flex min-h-11 items-center rounded-full bg-blue-700 px-5 py-2 font-medium !text-white !no-underline hover:bg-blue-800" href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">Open resume <span className="sr-only">(opens in a new tab)</span></a>
        </>}
        {section === "Contact" && <ul className="space-y-3 break-words">
          <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
          {[profile.links.github, profile.links.linkedin].map((link) => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}
        </ul>}
  </>;
}
