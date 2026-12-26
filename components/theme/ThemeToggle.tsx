"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { THEME_BY_ID, useThemeStore } from "@/lib/theme";
import { THEME_ICONS } from "./themeIcons";

/** Toolbar button: switches between light and dark. The full choice (incl. System) is in Settings. */
export function ThemeToggle({ className }: { className?: string }) {
  const resolved = useThemeStore((s) => s.resolved);
  const toggle = useThemeStore((s) => s.toggle);
  // The saved theme is only known after mount; render a stable icon until then
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isDark = THEME_BY_ID.get(resolved)?.colorScheme !== "light";
  const Icon = THEME_ICONS[mounted && !isDark ? "light" : "dark"];
  const label = mounted && !isDark ? "Switch to dark mode" : "Switch to light mode";

  return (
    <button
      type="button"
      onClick={toggle}
      title={label}
      aria-label={label}
      className={cn(
        "h-9 w-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-foreground hover:bg-slate-800 border border-slate-800 transition shrink-0",
        className
      )}
    >
      <Icon className="h-4 w-4" aria-hidden />
    </button>
  );
}
