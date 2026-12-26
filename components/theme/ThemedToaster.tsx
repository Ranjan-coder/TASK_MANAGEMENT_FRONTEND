"use client";

import { Toaster } from "sonner";
import { THEME_BY_ID, useThemeStore } from "@/lib/theme";

/** Toast notifications follow the active theme. */
export function ThemedToaster() {
  const resolved = useThemeStore((s) => s.resolved);
  return <Toaster richColors position="top-right" theme={THEME_BY_ID.get(resolved)?.colorScheme ?? "dark"} />;
}
