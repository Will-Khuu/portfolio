import type { ReactNode } from "react";
import { Mail } from "lucide-react";
import { profile } from "@/content/profile";
import type { PanelId } from "@/content/sources";
import { GitHubMark } from "./icons";
import type { View } from "./view-switch";

const tileClass = "group relative grid size-10 shrink-0 place-items-center rounded-xl text-xs font-bold "
  + "no-underline sm:size-11";

function DockLabel({ children }: { children: ReactNode }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2
      rounded-md border border-line bg-surface px-2 py-1 text-xs font-normal whitespace-nowrap text-ink
      opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
      {children}
    </span>
  );
}

function ActiveDot() {
  return <span aria-hidden="true" className="absolute -bottom-[5px] size-[3px] rounded-full bg-ink" />;
}

export function Dock({ view, onChange, onOpen, inert }: {
  view: View;
  onChange(view: View): void;
  onOpen(id: PanelId): void;
  inert: boolean;
}) {
  return (
    <nav aria-label="Dock" inert={inert} className="glass fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2
      items-center gap-1 rounded-2xl px-2 pt-[7px] pb-[9px] sm:gap-2">
      <button
        type="button"
        aria-label="Ask William AI"
        onClick={() => onChange("ask")}
        className={`${tileClass} bg-[linear-gradient(135deg,#f5f5f7,#8e8e93)] text-[#111]`}
      >
        AI
        <DockLabel>Ask William AI</DockLabel>
        {view === "ask" && <ActiveDot />}
      </button>
      <button
        type="button"
        aria-label="View my work"
        onClick={() => onChange("work")}
        className={`${tileClass} bg-glass-strong text-ink`}
      >
        ★
        <DockLabel>View my work</DockLabel>
        {view === "work" && <ActiveDot />}
      </button>
      <button
        type="button"
        aria-label="Skills"
        onClick={() => onOpen("skills")}
        className={`${tileClass} bg-glass-strong font-mono text-ink`}
      >
        &gt;_
        <DockLabel>Skills</DockLabel>
      </button>
      <button
        type="button"
        aria-label="Resume"
        onClick={() => onOpen("resume")}
        className={`${tileClass} bg-white text-[11px] text-[#ff3b30]`}
      >
        PDF
        <DockLabel>Resume</DockLabel>
      </button>
      <span aria-hidden="true" className="mx-0.5 h-9 w-px bg-line" />
      <a
        aria-label="GitHub"
        href={profile.links.github.href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${tileClass} bg-[#24292f] text-white`}
      >
        <GitHubMark />
        <DockLabel>GitHub</DockLabel>
      </a>
      <a
        aria-label="LinkedIn"
        href={profile.links.linkedin.href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${tileClass} bg-[#0a66c2] text-lg text-white`}
      >
        in
        <DockLabel>LinkedIn</DockLabel>
      </a>
      <a aria-label="Email" href={`mailto:${profile.email}`} className={`${tileClass} bg-glass-strong text-ink`}>
        <Mail aria-hidden="true" size={20} />
        <DockLabel>Email</DockLabel>
      </a>
    </nav>
  );
}
