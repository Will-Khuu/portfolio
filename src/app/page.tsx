"use client";

import { useEffect, useSyncExternalStore } from "react";
import { profile } from "@/content/profile";

import { Card, sections } from "@/components/cards";
import { Chat } from "@/components/chat";

function readSection() {
  return sections.find((label) => `#${label.toLowerCase()}` === window.location.hash) ?? "Me";
}

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function SectionCards() {
  const active = useSyncExternalStore(subscribe, readSection, () => "Me" as const);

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
      <section id="profile-card" aria-label={active} aria-live="off" className="rounded-2xl border border-zinc-200 p-6 sm:p-8">
        <Card section={active} />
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
      <Chat />
      <SectionCards />
    </main>
  );
}
