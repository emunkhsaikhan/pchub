"use client";

import { useLayoutEffect } from "react";
import { MoonIcon, SunIcon } from "@/components/icons";
import { restoreTheme, toggleTheme, useTheme } from "@/lib/use-theme";

/*
 * Both controls pick their icon and position from the `data-theme` attribute
 * in CSS, not from React state, so they are correct on first paint even when
 * the saved theme differs from the server-rendered default.
 */

/** Round glass button in the header. */
export function ThemeToggle() {
  const theme = useTheme();

  useLayoutEffect(() => {
    restoreTheme();
  }, []);

  return (
    <button
      type="button"
      aria-label="Харанхуй горим"
      aria-pressed={theme === "dark"}
      onClick={toggleTheme}
      className="glass press grid size-12 shrink-0 place-items-center rounded-full text-ink md:size-[60px]"
    >
      <MoonIcon size={20} className="dark:hidden" />
      <SunIcon size={20} className="hidden dark:block" />
    </button>
  );
}

/** Sliding switch in the footer. */
export function ThemeSwitch() {
  const theme = useTheme();

  return (
    <button
      type="button"
      role="switch"
      aria-label="Харанхуй горим"
      aria-checked={theme === "dark"}
      onClick={toggleTheme}
      className="group flex h-11 w-14 shrink-0 items-center"
    >
      <span className="relative block h-8 w-14 rounded-full bg-[#1f2633]/15 transition-colors duration-200 ease-out group-hover:bg-[#1f2633]/22 dark:bg-white/20 dark:group-hover:bg-white/28">
        {/* The knob travels across the track: on-screen movement, ease-in-out. */}
        <span className="absolute top-1 left-1 grid size-6 place-items-center rounded-full bg-white text-[#1f2633] shadow-[0_1px_3px_rgba(0,0,0,0.18)] transition-transform duration-250 ease-in-out group-active:scale-90 motion-reduce:transition-none dark:translate-x-6">
          <SunIcon size={14} strokeWidth={2.2} className="dark:hidden" />
          <MoonIcon size={14} strokeWidth={2.2} className="hidden dark:block" />
        </span>
      </span>
    </button>
  );
}
