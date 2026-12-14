"use client";

import { useTheme } from "./ThemeProvider";
import type { ThemeMode } from "@/config/theme";
import { cn } from "@/lib/utils";

const options: { value: ThemeMode; label: string; icon: React.ReactNode }[] = [
  {
    value: "auto",
    label: "Automatique (selon l'heure)",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-4" aria-hidden>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7v5l3 2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    value: "light",
    label: "Thème clair",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-4" aria-hidden>
        <circle cx="12" cy="12" r="4" />
        <path
          d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    value: "dark",
    label: "Thème sombre",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-4" aria-hidden>
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" strokeLinejoin="round" />
      </svg>
    ),
  },
];

/** Contrôle segmenté Auto / Clair / Sombre (radiogroup accessible). */
export function ThemeToggle({ className }: { className?: string }) {
  const { mode, theme, setMode } = useTheme();

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = options.findIndex((o) => o.value === mode);
    let next = idx;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % options.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + options.length) % options.length;
    else return;
    e.preventDefault();
    setMode(options[next].value);
    const btn = e.currentTarget.querySelectorAll<HTMLButtonElement>("button")[next];
    btn?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={`Thème (actuel : ${theme === "dark" ? "sombre" : "clair"})`}
      onKeyDown={onKeyDown}
      className={cn("relative flex items-center rounded-full border border-line p-1", className)}
    >
      {options.map((o) => {
        const active = mode === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={o.label}
            title={o.label}
            tabIndex={active ? 0 : -1}
            onClick={() => setMode(o.value)}
            className={cn(
              "relative grid size-11 place-items-center rounded-full transition-colors duration-300",
              active ? "bg-fg text-bg" : "text-fg-muted hover:text-fg",
            )}
          >
            {o.icon}
            {o.value === "auto" && (
              <span className="sr-only">{active ? ` (actuellement ${theme === "dark" ? "sombre" : "clair"})` : ""}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
