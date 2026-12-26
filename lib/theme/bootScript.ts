/**
 * Inline script for <head>: applies the saved theme before the first paint, so a
 * light-mode user never sees a dark flash while React loads.
 *
 * Security: built only from constants in the theme registry (JSON-encoded), never
 * from request or user data. What it reads from localStorage is checked against the
 * list of known ids before use, so a tampered value can only fall back to the default.
 * The CSP already allows inline scripts (next.config.mjs).
 */
import {
  DEFAULT_PREFERENCE,
  SYSTEM_THEME,
  THEME_PREFERENCES,
  THEME_STORAGE_KEY,
  THEMES
} from "./themes";

const schemes = Object.fromEntries(THEMES.map((t) => [t.id, t.colorScheme]));

export const THEME_BOOT_SCRIPT = `(function(){try{
var s=${JSON.stringify(schemes)},v=${JSON.stringify(THEME_PREFERENCES)},p=null;
try{p=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})}catch(e){}
if(v.indexOf(p)<0)p=${JSON.stringify(DEFAULT_PREFERENCE)};
if(p==="system")p=matchMedia("(prefers-color-scheme: dark)").matches?${JSON.stringify(SYSTEM_THEME.dark)}:${JSON.stringify(SYSTEM_THEME.light)};
var d=document.documentElement;d.setAttribute("data-theme",p);d.style.colorScheme=s[p];
}catch(e){}})()`.replace(/\n/g, "");
