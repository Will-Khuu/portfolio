import { FileText, Mail } from "lucide-react";
import { profile } from "@/content/profile";
import type { PanelId } from "@/content/sources";
import { GitHubMark, LinkedInMark } from "./icons";

const itemClass = "inline-flex h-11 shrink-0 items-center gap-1.5 rounded-md px-2 font-sans text-[13px] "
  + "text-ink no-underline hover:bg-accent-tint sm:gap-2 sm:px-3";

export function Dock({ onOpen, inert }: {
  onOpen(id: PanelId): void;
  inert: boolean;
}) {
  return (
    <nav aria-label="Dock" inert={inert} className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around
      border-t border-line bg-surface p-1 pb-[calc(0.25rem+env(safe-area-inset-bottom))]
      sm:inset-x-auto sm:bottom-4 sm:left-1/2 sm:-translate-x-1/2 sm:justify-start sm:rounded-lg sm:border sm:pb-1">
      <a
        href={profile.links.github.href}
        target="_blank"
        rel="noopener noreferrer"
        className={itemClass}
      >
        <GitHubMark width={15} height={15} />
        GitHub
        <span className="sr-only">(opens in a new tab)</span>
      </a>
      <a
        href={profile.links.linkedin.href}
        target="_blank"
        rel="noopener noreferrer"
        className={itemClass}
      >
        <LinkedInMark />
        LinkedIn
        <span className="sr-only">(opens in a new tab)</span>
      </a>
      <a href={`mailto:${profile.email}`} className={itemClass}>
        <Mail aria-hidden="true" size={15} />
        Email
      </a>
      <button type="button" onClick={() => onOpen("resume")} className={itemClass}>
        <FileText aria-hidden="true" size={15} />
        Resume
      </button>
    </nav>
  );
}
