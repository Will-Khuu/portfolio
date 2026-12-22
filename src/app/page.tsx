"use client";

import { useEffect, useSyncExternalStore } from "react";
import { profile } from "@/content/profile";

const sections = ["Me", "Projects", "Experience", "Skills", "Resume", "Contact"] as const;

function readSection() {
  return sections.find((label) => `#${label.toLowerCase()}` === window.location.hash) ?? "Me";
}

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function SectionCards() {
  const active = useSyncExternalStore(subscribe, readSection, () => "Me");

  useEffect(() => {
    if (!sections.some((label) => `#${label.toLowerCase()}` === window.location.hash)) {
      window.location.replace("#me");
    }
  }, []);

  return (
    <>
      <nav aria-label="Profile sections" className="mb-8 flex flex-wrap gap-2">
        {sections.map((label) => (
          <button
            key={label}
            type="button"
            aria-pressed={active === label}
            aria-controls="profile-card"
            onClick={() => { window.location.hash = label.toLowerCase(); }}
            className={`min-h-11 rounded-full border px-4 py-2 text-sm font-medium ${active === label ? "border-blue-700 bg-blue-700 text-white" : "border-zinc-200 text-zinc-600 hover:border-zinc-400 hover:text-zinc-950"}`}
          >
            {label}
          </button>
        ))}
      </nav>
      <section id="profile-card" aria-labelledby="card-heading" aria-live="off" className="rounded-2xl border border-zinc-200 p-6 sm:p-8">
        <h2 id="card-heading" className="mb-6 text-xl font-semibold tracking-tight text-zinc-950">{active}</h2>
        {active === "Me" && (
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
        {active === "Projects" && <div className="space-y-9">{profile.projects.map((project) => (
          <article key={project.slug}>
            <h3 className="font-semibold text-zinc-950">{project.name}</h3>
            <p className="mt-1 text-sm text-zinc-500">{project.dates}</p>
            <p className="mt-3">{project.summary}</p>
            <p className="mt-2 text-sm text-zinc-500">{project.stack.join(" · ")}</p>
            <ul className="mt-4 list-disc space-y-2 pl-5">{project.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
            <div className="mt-4 flex flex-wrap gap-4">{project.links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}</div>
          </article>
        ))}</div>}
        {active === "Experience" && <div className="space-y-9">{profile.experience.map((experience) => (
          <article key={`${experience.org}-${experience.role}`}>
            <h3 className="font-semibold text-zinc-950">{experience.role}</h3>
            <p>{experience.org}</p>
            <p className="mt-1 text-sm text-zinc-500">{experience.dates}</p>
            <ul className="mt-4 list-disc space-y-2 pl-5">{experience.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
          </article>
        ))}</div>}
        {active === "Skills" && <div className="space-y-6">{profile.skills.map((group) => (
          <div key={group.name}>
            <h3 className="mb-2 font-semibold text-zinc-950">{group.name}</h3>
            <ul className="flex flex-wrap gap-x-4 gap-y-1">{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        ))}</div>}
        {active === "Resume" && <>
          <p>View my resume as a PDF.</p>
          <a className="mt-5 inline-flex min-h-11 items-center rounded-full bg-blue-700 px-5 py-2 font-medium !text-white !no-underline hover:bg-blue-800" href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">Open resume <span className="sr-only">(opens in a new tab)</span></a>
        </>}
        {active === "Contact" && <ul className="space-y-3 break-words">
          <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
          {[profile.links.github, profile.links.linkedin].map((link) => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}
        </ul>}
      </section>
    </>
  );
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-[40rem] px-5 py-16 sm:px-8 sm:py-24">
      <header className="mb-9">
        <div className="mb-6 flex size-16 items-center justify-center rounded-full bg-blue-700 text-xl font-medium text-white">{profile.initials}</div>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">{profile.name}</h1>
        <p className="mt-3 text-lg text-zinc-700">{profile.headline}</p>
        <p className="mt-2 text-sm text-zinc-500">{profile.location}</p>
      </header>
      <SectionCards />
    </main>
  );
}
