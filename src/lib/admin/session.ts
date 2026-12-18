"use client";

import { useSyncExternalStore } from "react";
import { createStore } from "@/lib/stores";

/*
 * DEMO ONLY, not security. Until the backend exists, "signing in" remembers a
 * name in this browser so the admin screens can be shown; anyone who opens
 * /admin can do the same. Real sign-in and server-side checks replace this.
 */
export type AdminSession = { name: string };

export const sessionStore = createStore<AdminSession | null>(
  "pchub-admin-session",
  null,
  (v): v is AdminSession | null =>
    v === null || (typeof v === "object" && typeof (v as AdminSession).name === "string"),
);

let opened = 0;
const never = () => () => {};

/**
 * When this tab first asked for the time, or 0 while the page is being
 * prerendered (which must not read the clock). Sample data and "today"
 * totals are worked out from it, so they stay put while the tab is open.
 */
export function useOpenedAt(): number {
  return useSyncExternalStore(
    never,
    () => (opened ||= Date.now()),
    () => 0,
  );
}
