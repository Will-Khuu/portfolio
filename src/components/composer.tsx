import { useState } from "react";
import { CornerDownLeft } from "lucide-react";

export function Composer(props: {
  value: string;
  onChange(v: string): void;
  onSubmit(): void;
  disabled: boolean;
  placeholder: string;
  size?: "lg" | "md";
  describedBy?: string;
}) {
  const sendDisabled = props.disabled || !props.value.trim();
  const inputSize = props.size === "lg" ? "text-[19px]" : "text-[16px]";
  const [shown, setShown] = useState({ current: props.placeholder, previous: "" });
  if (shown.current !== props.placeholder) setShown({ current: props.placeholder, previous: shown.current });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!sendDisabled) props.onSubmit();
      }}
      className="flex w-full items-center gap-2 border-b border-ink/70 pb-2 focus-within:border-accent"
    >
      <div className="relative min-w-0 flex-1 overflow-hidden">
        <input
          aria-label="Ask a question"
          aria-describedby={props.describedBy}
          maxLength={500}
          placeholder={props.placeholder}
          value={props.value}
          onChange={(event) => props.onChange(event.target.value)}
          disabled={props.disabled}
          className={`w-full bg-transparent font-serif placeholder:text-transparent ${inputSize}`}
        />
        {!props.value && (
          <span aria-hidden="true" className={`pointer-events-none absolute inset-0 font-serif text-muted ${inputSize}`}>
            {shown.previous && (
              <span key={`out-${shown.previous}`} className="placeholder-out absolute inset-0 flex items-center">
                <span className="truncate">{shown.previous}</span>
              </span>
            )}
            <span
              key={shown.current}
              className={`absolute inset-0 flex items-center ${shown.previous ? "placeholder-in" : ""}`}
            >
              <span className="truncate">{shown.current}</span>
            </span>
          </span>
        )}
      </div>
      <span className="hidden shrink-0 font-sans text-xs text-muted sm:inline">William AI</span>
      <button
        type="submit"
        aria-label="Send question"
        disabled={sendDisabled}
        className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md bg-inverse px-3 font-sans text-[13px] font-medium text-inverse-ink disabled:opacity-40"
      >
        Ask <CornerDownLeft aria-hidden="true" size={14} />
      </button>
    </form>
  );
}
