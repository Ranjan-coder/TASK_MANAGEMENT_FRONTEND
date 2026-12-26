/** Public API of the theme module (app code imports from "@/lib/theme"). */
export {
  THEMES,
  THEME_BY_ID,
  THEME_PREFERENCES,
  DEFAULT_PREFERENCE,
  isThemePreference,
  type ThemeDefinition,
  type ThemeId,
  type ThemePreference,
  type ColorScheme
} from "./themes";
export { useThemeStore, initTheme } from "./themeStore";
export { THEME_BOOT_SCRIPT } from "./bootScript";
