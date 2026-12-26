import { Moon, Sun, Monitor, type LucideIcon } from "lucide-react";
import type { ThemePreference } from "@/lib/theme";

/** One icon per choice. A Record, so TypeScript flags a new theme that has no icon. */
export const THEME_ICONS: Readonly<Record<ThemePreference, LucideIcon>> = {
  light: Sun,
  dark: Moon,
  system: Monitor
};

export const SYSTEM_LABEL = "System";
export const SYSTEM_DESCRIPTION = "Match your device setting";
