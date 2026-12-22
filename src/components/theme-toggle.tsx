"use client";

import { useEffect, useState, type JSX } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle(): JSX.Element {
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);

  useEffect(() => {
    const current = document.documentElement.dataset.theme;
    const isKnownTheme = current === "light" || current === "dark";
    const initial = isKnownTheme ? current : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    // The initial placeholder must match the server until the browser theme is known.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(initial);
  }, []);

  function toggle() {
    const next = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      console.warn("Unable to save theme preference.");
    }
  }

  if (theme === null) {
    return <span aria-hidden="true" className="block size-9" />;
  }

  const Icon = theme === "light" ? Moon : Sun;
  const label = theme === "light" ? "Switch to dark theme" : "Switch to light theme";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      className="flex size-9 items-center justify-center rounded-full bg-transparent text-muted hover:text-ink"
    >
      <Icon aria-hidden="true" size={18} />
    </button>
  );
}
