/**
 * Runtime theme state.
 *
 *  preference: what the user chose ("light" | "dark" | "system"), saved per browser
 *  resolved:   the theme actually shown ("system" mapped through the OS setting)
 *
 * Applying a theme is a single attribute write on <html>; colours update through CSS
 * variables, so no component re-renders for colour. Only components that display the
 * choice (toggle, picker, toaster) subscribe to this store.
 *
 * Kept in sync with: the OS setting (when "system"), and other tabs (storage event).
 */
import { create } from "zustand";
import {
  DEFAULT_PREFERENCE,
  DEFAULT_THEME_ID,
  SYSTEM_THEME,
  THEME_BY_ID,
  THEME_PREFERENCES,
  THEME_STORAGE_KEY,
  isThemePreference,
  type ThemeId,
  type ThemePreference
} from "./themes";

interface ThemeState {
  preference: ThemePreference;
  resolved: ThemeId;
  setPreference: (preference: ThemePreference) => void;
  /** Switch between the light and dark themes (the toolbar button). */
  toggle: () => void;
  /** Step through every choice in order (themes, then system). */
  cycle: () => void;
}

const DARK_QUERY = "(prefers-color-scheme: dark)";
const isBrowser = typeof window !== "undefined";

const systemTheme = (): ThemeId =>
  isBrowser && window.matchMedia(DARK_QUERY).matches ? SYSTEM_THEME.dark : SYSTEM_THEME.light;

const resolve = (preference: ThemePreference): ThemeId =>
  preference === "system" ? systemTheme() : preference;

function readStored(): ThemePreference {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(value) ? value : DEFAULT_PREFERENCE;
  } catch {
    return DEFAULT_PREFERENCE; // storage blocked (private mode, policy)
  }
}

function writeStored(preference: ThemePreference) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    /* not persisted, still applied for this page */
  }
}

/**
 * Write the theme to <html>. Skips when unchanged. Transitions are paused for one frame
 * so the many `transition` classes don't animate every colour on the page at once.
 */
function applyToDocument(theme: ThemeId) {
  if (!isBrowser) return;
  const root = document.documentElement;
  if (root.dataset.theme === theme) return;
  root.setAttribute("data-theme-switching", "");
  root.dataset.theme = theme;
  root.style.colorScheme = THEME_BY_ID.get(theme)!.colorScheme;
  window.requestAnimationFrame(() =>
    window.requestAnimationFrame(() => root.removeAttribute("data-theme-switching"))
  );
}

// Precomputed so toggle/cycle are O(1) lookups
const NEXT_PREFERENCE: ReadonlyMap<ThemePreference, ThemePreference> = new Map(
  THEME_PREFERENCES.map((p, i) => [p, THEME_PREFERENCES[(i + 1) % THEME_PREFERENCES.length]] as const)
);
const OPPOSITE: Readonly<Record<"light" | "dark", ThemeId>> = { light: SYSTEM_THEME.dark, dark: SYSTEM_THEME.light };

export const useThemeStore = create<ThemeState>((set, get) => {
  const commit = (preference: ThemePreference, persist: boolean) => {
    const resolved = resolve(preference);
    if (persist) writeStored(preference);
    applyToDocument(resolved);
    if (preference !== get().preference || resolved !== get().resolved) set({ preference, resolved });
  };

  return {
    // Server render and first client render use the defaults (no hydration mismatch);
    // initTheme() then loads the saved choice. The DOM is already correct from the boot script.
    preference: DEFAULT_PREFERENCE,
    resolved: DEFAULT_THEME_ID,
    setPreference: (preference) => {
      if (isThemePreference(preference)) commit(preference, true);
    },
    toggle: () => {
      const scheme = THEME_BY_ID.get(get().resolved)!.colorScheme;
      commit(OPPOSITE[scheme], true);
    },
    cycle: () => commit(NEXT_PREFERENCE.get(get().preference)!, true)
  };
});

/** Internal: re-resolve without saving (OS change, another tab). */
function sync(preference: ThemePreference) {
  const resolved = resolve(preference);
  applyToDocument(resolved);
  useThemeStore.setState({ preference, resolved });
}

/**
 * Start theme syncing. Call once on the client (see app/providers.tsx).
 * Returns a cleanup function.
 */
export function initTheme(): () => void {
  if (!isBrowser) return () => {};
  sync(readStored());

  const media = window.matchMedia(DARK_QUERY);
  const onSystemChange = () => {
    if (useThemeStore.getState().preference === "system") sync("system");
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY) return;
    sync(isThemePreference(event.newValue) ? event.newValue : DEFAULT_PREFERENCE);
  };

  media.addEventListener("change", onSystemChange);
  window.addEventListener("storage", onStorage);
  return () => {
    media.removeEventListener("change", onSystemChange);
    window.removeEventListener("storage", onStorage);
  };
}
