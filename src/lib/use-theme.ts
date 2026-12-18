"use client";

import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "./theme-script";

export type Theme = "light" | "dark";

const CHANGE_EVENT = "pchub:theme";

function readTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

/** The theme currently applied to <html>. Renders as "light" on the server. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, readTheme, () => "light");
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable (private mode); the theme still applies for this visit.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function toggleTheme() {
  applyTheme(readTheme() === "dark" ? "light" : "dark");
}

/**
 * Re-applies the saved theme. In development, Strict Mode's remount resets
 * <html> to its JSX attributes and drops what the inline script set.
 */
export function restoreTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if ((saved === "dark" || saved === "light") && saved !== readTheme()) {
      document.documentElement.dataset.theme = saved;
      window.dispatchEvent(new Event(CHANGE_EVENT));
    }
  } catch {
    // Nothing saved to restore.
  }
}
