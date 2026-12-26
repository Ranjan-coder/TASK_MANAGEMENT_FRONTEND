/**
 * Theme registry: the single source of truth for every colour theme.
 *
 * Pure data (no React, no DOM, no Tailwind imports) so it is shared by:
 *   - tailwind.config.ts (build time) -> generates the CSS variables per theme
 *   - lib/theme/bootScript.ts         -> applies the saved theme before first paint
 *   - lib/theme/themeStore.ts         -> runtime switching
 *
 * How colours work
 *   Components keep using ordinary Tailwind classes (`bg-slate-900`, `text-violet-300`).
 *   Those colours resolve to CSS variables, and each theme assigns the variables:
 *     - `neutral`     backs the whole `slate-*` scale (surfaces, borders, text)
 *     - `accentShift` swaps light accent shades for darker ones (contrast on light surfaces)
 *     - `semantic`    backs the semantic tokens (`bg-card`, `text-foreground`, ...)
 *   Switching theme is one attribute write on <html>; no component re-renders for colour.
 *
 * Adding a theme (e.g. "dim", "high-contrast"):
 *   1. add an entry to THEMES below (TypeScript checks it is complete)
 *   2. add its icon in components/theme/themeIcons.ts
 *   That's all: CSS, the boot script, the toggle and the Settings picker pick it up.
 */

export type ColorScheme = "light" | "dark";

export const SHADE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type ShadeStep = (typeof SHADE_STEPS)[number];

/** Accent hues whose shades are theme-aware (all of Tailwind's chromatic hues). */
export const ACCENT_HUES = [
  "red", "orange", "amber", "yellow", "lime", "green", "emerald", "teal", "cyan",
  "sky", "blue", "indigo", "violet", "purple", "fuchsia", "pink", "rose"
] as const;
export type AccentHue = (typeof ACCENT_HUES)[number];

/** The neutral scale that backs `slate-*`. */
export const NEUTRAL_HUE = "slate";

export const SEMANTIC_TOKENS = [
  "background", "foreground",
  "card", "card-foreground",
  "popover", "popover-foreground",
  "primary", "primary-foreground",
  "secondary", "secondary-foreground",
  "muted", "muted-foreground",
  "accent", "accent-foreground",
  "destructive", "destructive-foreground",
  "border", "input", "ring"
] as const;
export type SemanticToken = (typeof SEMANTIC_TOKENS)[number];

/**
 * A colour value: a hex literal (`#0f172a`) or a reference to a palette variable
 * (`slate-900`, `violet-600`). A reference follows the active theme, so a token
 * such as `card: "slate-900"` stays correct in every theme without repeating values.
 */
export type ColorValue = `#${string}` | `${typeof NEUTRAL_HUE | AccentHue}-${ShadeStep}`;

export interface ThemeDefinition {
  /** Stable id: stored in localStorage and written to <html data-theme>. Never rename. */
  readonly id: string;
  readonly label: string;
  readonly description: string;
  /** Native UI (scrollbars, form controls, date pickers) and the OS "system" mapping. */
  readonly colorScheme: ColorScheme;
  readonly neutral: Readonly<Record<ShadeStep, `#${string}`>>;
  readonly accentShift: Readonly<Partial<Record<ShadeStep, ShadeStep>>>;
  readonly semantic: Readonly<Record<SemanticToken, ColorValue>>;
}

/** Tokens that read the same in every theme because they reference the neutral scale. */
const SHARED_SEMANTIC = {
  background: "slate-950",
  card: "slate-900",
  "card-foreground": "slate-100",
  popover: "slate-900",
  "popover-foreground": "slate-100",
  primary: "violet-600",
  "primary-foreground": "#ffffff",
  secondary: "slate-800",
  "secondary-foreground": "slate-100",
  muted: "slate-800",
  "muted-foreground": "slate-400",
  accent: "slate-800",
  "accent-foreground": "slate-100",
  destructive: "rose-600",
  "destructive-foreground": "#ffffff",
  border: "slate-800",
  input: "slate-700",
  ring: "violet-500"
} as const satisfies Omit<Record<SemanticToken, ColorValue>, "foreground">;

const THEME_LIST = [
  {
    id: "dark",
    label: "Dark",
    description: "Easy on the eyes in low light",
    colorScheme: "dark",
    // Tailwind's own slate values: dark mode looks exactly as the app was designed.
    neutral: {
      50: "#f8fafc", 100: "#f1f5f9", 200: "#e2e8f0", 300: "#cbd5e1", 400: "#94a3b8",
      500: "#64748b", 600: "#475569", 700: "#334155", 800: "#1e293b", 900: "#0f172a", 950: "#020617"
    },
    accentShift: {},
    semantic: { ...SHARED_SEMANTIC, foreground: "#ffffff" }
  },
  {
    id: "light",
    label: "Light",
    description: "Bright and crisp for daytime work",
    colorScheme: "light",
    // The scale is mirrored around 500 and tuned for light surfaces:
    // 950 = page, 900 = cards, 800 = subtle borders / hover, 700 = input borders,
    // 400-300 = secondary / body text, 100-50 = strongest text.
    neutral: {
      50: "#020617", 100: "#0f172a", 200: "#1e293b", 300: "#334155", 400: "#475569",
      500: "#64748b", 600: "#94a3b8", 700: "#cbd5e1", 800: "#e2e8f0", 900: "#ffffff", 950: "#f1f5f9"
    },
    // Accent text written for dark surfaces (e.g. text-violet-300) would be too pale
    // on white, so light shades borrow darker ones. 500+ (buttons, tints) are unchanged.
    accentShift: { 50: 950, 100: 900, 200: 800, 300: 700, 400: 700 },
    semantic: { ...SHARED_SEMANTIC, foreground: "#020617" }
  }
] as const satisfies readonly ThemeDefinition[];

export type ThemeId = (typeof THEME_LIST)[number]["id"];
/** What the user picks: a concrete theme, or follow the operating system. */
export type ThemePreference = ThemeId | "system";

export const THEMES: readonly ThemeDefinition[] = THEME_LIST;

/** O(1) lookup by id. */
export const THEME_BY_ID: ReadonlyMap<ThemeId, ThemeDefinition> = new Map(
  THEME_LIST.map((t) => [t.id, t] as const)
);

/** Theme used when nothing is saved: keeps today's look for existing users. */
export const DEFAULT_THEME_ID: ThemeId = "dark";
export const DEFAULT_PREFERENCE: ThemePreference = "dark";

/** Which theme "system" resolves to for each OS colour scheme. */
export const SYSTEM_THEME: Readonly<Record<ColorScheme, ThemeId>> = { dark: "dark", light: "light" };

/** Ordered choices for pickers: every theme, then "system". */
export const THEME_PREFERENCES: readonly ThemePreference[] = [...THEME_LIST.map((t) => t.id), "system"];

const PREFERENCE_SET: ReadonlySet<string> = new Set(THEME_PREFERENCES);

/** Type guard for untrusted input (localStorage, other tabs): O(1). */
export const isThemePreference = (value: unknown): value is ThemePreference =>
  typeof value === "string" && PREFERENCE_SET.has(value);

export const isThemeId = (value: unknown): value is ThemeId =>
  typeof value === "string" && THEME_BY_ID.has(value as ThemeId);

/** localStorage key (per browser, never sent to the server). */
export const THEME_STORAGE_KEY = "serenx.theme";
