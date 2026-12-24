import { profile } from "@/content/profile";
import type { IntroPanel } from "@/content/sources";
import type { View } from "./home";
import { ThemeToggle } from "./theme-toggle";

export function MenuBar({ view, onChange, onOpen, onHome, homeDisabled, inert }: {
  view: View;
  onChange(view: View): void;
  onOpen(id: IntroPanel): void;
  onHome(): void;
  homeDisabled: boolean;
  inert: boolean;
}) {
  return (
    <header inert={inert} className="sticky top-0 z-30 h-12 w-full border-b border-line bg-bg">
      <div className="mx-auto flex h-full max-w-[64rem] items-center justify-between gap-2 px-5 sm:px-8">
        <button
          type="button"
          onClick={onHome}
          disabled={homeDisabled}
          aria-label="William Khuu home"
          className="inline-flex min-h-11 shrink-0 items-center font-sans text-[14px] font-semibold disabled:cursor-default"
        >
          {profile.name}
        </button>
        <nav aria-label="Main navigation" className="flex items-center gap-2 font-sans text-[13.5px] sm:gap-5">
          {(["ask", "work"] as const).map((item) => (
            <button
              type="button"
              key={item}
              aria-current={view === item ? "page" : undefined}
              onClick={() => onChange(item)}
              className="inline-flex min-h-11 items-center text-muted hover:text-ink aria-current:text-ink"
            >
              {item === "ask" ? "Ask" : "Work"}
            </button>
          ))}
          <button type="button" onClick={() => onOpen("about")} className="hidden min-h-11 items-center text-muted hover:text-ink sm:inline-flex">
            About
          </button>
          <button type="button" onClick={() => onOpen("resume")} className="hidden min-h-11 items-center text-muted hover:text-ink sm:inline-flex">
            Resume
          </button>
          <button type="button" onClick={() => onOpen("contact")} className="inline-flex min-h-11 items-center text-muted hover:text-ink">
            Contact
          </button>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
