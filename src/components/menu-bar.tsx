import { profile } from "@/content/profile";
import type { IntroPanel } from "@/content/sources";
import { ThemeToggle } from "./theme-toggle";
import type { View } from "./view-switch";

export function MenuBar({ view, onChange, onOpen, onHome, homeDisabled, inert }: {
  view: View;
  onChange(view: View): void;
  onOpen(id: IntroPanel): void;
  onHome(): void;
  homeDisabled: boolean;
  inert: boolean;
}) {
  return (
    <header
      inert={inert}
      className="glass sticky top-0 z-30 flex h-10 w-full items-center justify-between gap-2 border-0
        border-b px-3 text-[13px] sm:px-[18px]"
    >
      <div className="flex shrink-0 items-center gap-2 sm:gap-5">
        <button
          type="button"
          onClick={onHome}
          disabled={homeDisabled}
          aria-label="William AI home"
          className="flex items-center gap-2 disabled:cursor-default"
        >
          <span className="grid size-5 place-items-center rounded-[5px] bg-inverse text-[9px] font-bold text-inverse-ink">
            WK
          </span>
          <span className="font-semibold">William AI</span>
        </button>
        <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-5">
          {(["ask", "work"] as const).map((item) => (
            <button
              type="button"
              key={item}
              aria-current={view === item ? "page" : undefined}
              onClick={() => onChange(item)}
              className={view === item ? "text-ink" : "text-muted hover:text-ink"}
            >
              {item === "ask" ? "Ask" : "Work"}
            </button>
          ))}
          <button type="button" onClick={() => onOpen("about")} className="text-muted hover:text-ink">About</button>
          <button type="button" onClick={() => onOpen("contact")} className="text-muted hover:text-ink">
            Contact
          </button>
        </nav>
      </div>
      <div className="flex items-center gap-1 sm:gap-4">
        <span className="flex items-center gap-2 text-muted">
          <span
            className="size-1.5 shrink-0 rounded-full bg-accent shadow-[0_0_6px_var(--accent)]"
            role="img"
            aria-label={profile.availability}
          />
          <span className="hidden sm:inline" aria-hidden="true">{profile.availability}</span>
        </span>
        <ThemeToggle />
        <span className="hidden text-muted sm:inline">{profile.location.split(",")[0]}</span>
      </div>
    </header>
  );
}
