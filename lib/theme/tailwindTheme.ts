/**
 * Build-time bridge between the theme registry and Tailwind.
 * Imported only by tailwind.config.ts: never by app code (it pulls in tailwindcss).
 *
 *  - themeColors():  Tailwind colour config where theme-aware colours read CSS variables
 *                    (`rgb(var(--c-slate-900) / <alpha-value>)`, so `/50` opacity still works)
 *  - themePlugin:    emits the variables for every theme into @layer base
 *
 * Output (abridged):
 *   :root, .theme-static { --c-slate-50: 248 250 252; ... --c-violet-300: 196 181 253; ... }
 *   :root, [data-theme="dark"]  { color-scheme: dark;  --c-slate-*: ...; --background: ...; }
 *   [data-theme="light"]        { color-scheme: light; --c-slate-*: ...; --c-violet-300: <violet-700>; ... }
 *   .theme-static { ...literal palette again }  -> a subtree that must not change with the theme
 *                                                  (printed receipts, badges on bright colours)
 */
import plugin from "tailwindcss/plugin";
import tailwindColors from "tailwindcss/colors";
import {
  ACCENT_HUES,
  DEFAULT_THEME_ID,
  NEUTRAL_HUE,
  SEMANTIC_TOKENS,
  SHADE_STEPS,
  THEMES,
  type ColorValue,
  type ThemeDefinition
} from "./themes";

type CssBlock = Record<string, string>;

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** "#7c3aed" -> "124 58 237" (space-separated channels for `rgb(var(--x) / a)`). */
export function hexToChannels(hex: string): string {
  const match = HEX.exec(hex.trim());
  if (!match) throw new Error(`[theme] invalid hex colour: ${hex}`);
  let h = match[1];
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  const n = parseInt(h, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

const paletteVar = (hue: string, step: number) => `--c-${hue}-${step}`;
const rgbVar = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

/** A hex value becomes channels; a palette reference reads that palette variable. */
const resolveValue = (value: ColorValue): string =>
  value.startsWith("#") ? hexToChannels(value) : `var(--c-${value})`;

const literal = (hue: string, step: number): string => {
  const hex = (tailwindColors as unknown as Record<string, Record<number, string>>)[hue]?.[step];
  if (!hex) throw new Error(`[theme] unknown Tailwind colour ${hue}-${step}`);
  return hex;
};

/** The untouched Tailwind palette for every theme-aware hue. */
function literalPalette(): CssBlock {
  const block: CssBlock = {};
  for (const hue of [NEUTRAL_HUE, ...ACCENT_HUES])
    for (const step of SHADE_STEPS) block[paletteVar(hue, step)] = hexToChannels(literal(hue, step));
  return block;
}

/** Only what a theme changes: neutral scale, shifted accent shades, semantic tokens. */
function themeBlock(theme: ThemeDefinition): CssBlock {
  const block: CssBlock = {
    "color-scheme": theme.colorScheme,
    // Native date/time picker icons are dark glyphs: invert them on dark themes
    "--native-icon-invert": theme.colorScheme === "dark" ? "1" : "0"
  };
  for (const step of SHADE_STEPS) block[paletteVar(NEUTRAL_HUE, step)] = hexToChannels(theme.neutral[step]);
  for (const [from, to] of Object.entries(theme.accentShift))
    for (const hue of ACCENT_HUES) block[paletteVar(hue, Number(from))] = hexToChannels(literal(hue, to!));
  for (const token of SEMANTIC_TOKENS) block[`--${token}`] = resolveValue(theme.semantic[token]);
  return block;
}

export function buildThemeCss(): Record<string, CssBlock> {
  const css: Record<string, CssBlock> = { ":root": literalPalette() };
  for (const theme of THEMES) {
    // The default theme also applies with no attribute (before JS, or if storage is blocked)
    const selector = theme.id === DEFAULT_THEME_ID ? `:root, [data-theme="${theme.id}"]` : `[data-theme="${theme.id}"]`;
    css[selector] = themeBlock(theme);
  }
  // Last, so it wins over a theme set on an ancestor
  css[".theme-static"] = literalPalette();
  return css;
}

const scale = (hue: string) =>
  Object.fromEntries(SHADE_STEPS.map((step) => [step, rgbVar(paletteVar(hue, step))]));

/** Colour config for tailwind.config.ts `theme.extend.colors`. */
export function themeColors() {
  const token = (name: string) => rgbVar(`--${name}`);
  return {
    [NEUTRAL_HUE]: scale(NEUTRAL_HUE),
    ...Object.fromEntries(ACCENT_HUES.map((hue) => [hue, scale(hue)])),
    background: token("background"),
    foreground: token("foreground"),
    card: { DEFAULT: token("card"), foreground: token("card-foreground") },
    popover: { DEFAULT: token("popover"), foreground: token("popover-foreground") },
    primary: { DEFAULT: token("primary"), foreground: token("primary-foreground") },
    secondary: { DEFAULT: token("secondary"), foreground: token("secondary-foreground") },
    muted: { DEFAULT: token("muted"), foreground: token("muted-foreground") },
    accent: { DEFAULT: token("accent"), foreground: token("accent-foreground") },
    destructive: { DEFAULT: token("destructive"), foreground: token("destructive-foreground") },
    border: token("border"),
    input: token("input"),
    ring: token("ring")
  };
}

export const themePlugin = plugin(({ addBase }) => {
  addBase(buildThemeCss());
});
