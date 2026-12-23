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

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!sendDisabled) props.onSubmit();
      }}
      className="glass flex w-full items-center gap-2 rounded-[18px] p-2 pl-5"
    >
      <input
        aria-label="Ask a question"
        aria-describedby={props.describedBy}
        maxLength={500}
        placeholder={props.placeholder}
        value={props.value}
        onChange={(event) => props.onChange(event.target.value)}
        disabled={props.disabled}
        className="min-w-0 flex-1 bg-transparent text-[15px] placeholder:text-muted"
      />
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
