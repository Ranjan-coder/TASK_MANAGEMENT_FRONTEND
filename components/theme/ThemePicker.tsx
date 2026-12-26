"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { THEME_BY_ID, THEME_PREFERENCES, useThemeStore, type ThemePreference } from "@/lib/theme";
import { SYSTEM_DESCRIPTION, SYSTEM_LABEL, THEME_ICONS } from "./themeIcons";

const describe = (p: ThemePreference) =>
  p === "system"
    ? { label: SYSTEM_LABEL, description: SYSTEM_DESCRIPTION }
    : { label: THEME_BY_ID.get(p)!.label, description: THEME_BY_ID.get(p)!.description };

/** Every theme + System as an accessible radio group (arrow keys move the choice). */
export function ThemePicker() {
  const preference = useThemeStore((s) => s.preference);
  const setPreference = useThemeStore((s) => s.setPreference);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const i = THEME_PREFERENCES.indexOf(preference);
    const next = THEME_PREFERENCES[(i + delta + THEME_PREFERENCES.length) % THEME_PREFERENCES.length];
    setPreference(next);
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-value="${next}"]`)?.focus();
  };

  return (
    <div role="radiogroup" aria-label="Theme" onKeyDown={onKeyDown} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {THEME_PREFERENCES.map((p) => {
        const Icon = THEME_ICONS[p];
        const { label, description } = describe(p);
        const selected = mounted && p === preference;
        return (
          <button
            key={p}
            type="button"
            role="radio"
            data-value={p}
            aria-checked={selected}
            tabIndex={selected || (!mounted && p === THEME_PREFERENCES[0]) ? 0 : -1}
            onClick={() => setPreference(p)}
            className={cn(
              "flex items-start gap-3 p-4 rounded-xl border text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500",
              selected
                ? "border-violet-500/60 bg-violet-600/15 ring-1 ring-violet-500/30"
                : "border-slate-800 bg-slate-950/40 hover:border-slate-700 hover:bg-slate-800/50"
            )}
          >
            <span
              className={cn(
                "h-9 w-9 rounded-lg flex items-center justify-center shrink-0",
                selected ? "bg-violet-600 text-white" : "bg-slate-800 text-slate-300"
              )}
            >
              <Icon className="h-4 w-4" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-foreground">{label}</span>
              <span className="block text-xs text-slate-400 mt-0.5">{description}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
