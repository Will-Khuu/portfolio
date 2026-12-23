import { useState } from "react";
import { ArrowUp } from "lucide-react";
import type { Mode } from "@/lib/chat-guards";

export function Composer(props: {
  value: string;
  onChange(v: string): void;
  onSubmit(): void;
  disabled: boolean;
  placeholder: string;
  mode: Mode;
  onMode(m: Mode): void;
  showModePicker: boolean;
  describedBy?: string;
}) {
  const sendDisabled = props.disabled || !props.value.trim();
  const [shown, setShown] = useState({ current: props.placeholder, previous: "" });
  if (shown.current !== props.placeholder) setShown({ current: props.placeholder, previous: shown.current });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!sendDisabled) props.onSubmit();
      }}
      className="glass flex w-full items-center gap-2 rounded-[18px] p-2 pl-5"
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
          className="w-full bg-transparent text-[15px] placeholder:text-transparent"
        />
        {!props.value && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 text-[15px] text-muted">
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
      {props.showModePicker && (
        <select
          aria-label="Answer style"
          value={props.mode}
          onChange={(event) => props.onMode(event.target.value as Mode)}
          className="max-w-24 bg-transparent font-mono text-xs text-muted sm:max-w-none"
        >
          <option value="default">William-1</option>
          <option value="deep">Deep dive</option>
          <option value="recruiter">Recruiter</option>
        </select>
      )}
      <button
        type="submit"
        aria-label="Send question"
        disabled={sendDisabled}
        className="grid size-9 shrink-0 place-items-center rounded-full bg-inverse text-inverse-ink disabled:opacity-40"
      >
        <ArrowUp aria-hidden="true" size={20} />
      </button>
    </form>
  );
}
