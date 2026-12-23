import type { KeyboardEvent } from "react";

export type View = "ask" | "work";

export function ViewSwitch({ view, onChange }: { view: View; onChange(view: View): void }) {
  function move(event: KeyboardEvent<HTMLButtonElement>) {
    const arrowKey = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key);
    if (!arrowKey) return;
    event.preventDefault();
    const next = view === "work" ? "ask" : "work";
    onChange(next);
    requestAnimationFrame(() => {
      const group = document.querySelector('[role="radiogroup"][aria-label="View"]');
      group?.querySelector<HTMLButtonElement>(`[data-view="${next}"]`)?.focus();
    });
  }

  return (
    <div role="radiogroup" aria-label="View" className="flex shrink-0 items-center text-[13.5px]">
      <button
        type="button"
        role="radio"
        aria-checked={view === "work"}
        tabIndex={view === "work" ? 0 : -1}
        data-view="work"
        onClick={() => onChange("work")}
        onKeyDown={move}
        className={`flex items-center gap-3 ${view === "work" ? "font-semibold text-ink" : "text-muted"}`}
      >
        View my work
        <span aria-hidden="true" className="relative h-[26px] w-6 rounded-l-full bg-inverse">
          {view === "work" && (
            <span className="absolute top-[3px] left-[3px] size-5 rounded-full bg-inverse-ink" />
          )}
        </span>
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={view === "ask"}
        tabIndex={view === "ask" ? 0 : -1}
        data-view="ask"
        onClick={() => onChange("ask")}
        onKeyDown={move}
        className={`flex items-center gap-3 ${view === "ask" ? "font-semibold text-ink" : "text-muted"}`}
      >
        <span aria-hidden="true" className="relative h-[26px] w-6 rounded-r-full bg-inverse">
          {view === "ask" && (
            <span className="absolute top-[3px] right-[3px] size-5 rounded-full bg-inverse-ink" />
          )}
        </span>
        Ask William AI
      </button>
    </div>
  );
}
