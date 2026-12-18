"use client";

import { useMemo } from "react";
import { products as catalog } from "@/data/catalog";
import { createStore, notifyStore } from "@/lib/stores";
import { useOpenedAt } from "./session";

/*
 * "Tell me when it's back" requests: the ones left in this browser plus a few
 * sample ones, grouped by product, and which of them the shop has already
 * called. Moves to the shop API with the backend.
 */

export type StockRequest = {
  /** `${slug}:${phone}` */
  key: string;
  slug: string;
  phone: string;
  at: string;
  /** The shop has let this person know. */
  told: boolean;
  /** Made-up data for the demo. */
  sample?: boolean;
};

const NONE: string[] = [];
const toldStore = createStore<string[]>(
  "pchub-admin-alerts-told",
  NONE,
  (v): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string"),
);

export function setTold(keys: string[], told: boolean) {
  toldStore.update((current) => {
    const rest = current.filter((key) => !keys.includes(key));
    return told ? [...rest, ...keys] : rest;
  });
}

export function resetTold() {
  toldStore.set(NONE);
}

const HOUR = 3_600_000;

// Made-up numbers on the first sold-out products, so the screen is not empty.
const samplePhones = [
  ["99001122", "88113344", "95006677"],
  ["99445566", "80667788"],
];

function sampleRequests(now: number): Omit<StockRequest, "told">[] {
  const soldOut = catalog.filter((p) => p.stock === 0 && !p.preorder).slice(0, samplePhones.length);
  return soldOut.flatMap((p, i) =>
    samplePhones[i].map((phone, j) => ({
      key: `${p.slug}:${phone}`,
      slug: p.slug,
      phone,
      at: new Date(now - (i * 30 + j * 9 + 3) * HOUR).toISOString(),
      sample: true,
    })),
  );
}

/** Every request, newest first. Empty until the page has loaded in the browser. */
export function useStockRequests(): StockRequest[] {
  const left = notifyStore.use();
  const told = toldStore.use();
  const now = useOpenedAt();
  return useMemo(() => {
    if (!now) return [];
    const real = left.map((r) => ({ key: `${r.slug}:${r.phone}`, slug: r.slug, phone: r.phone, at: r.at }));
    const seen = new Set(real.map((r) => r.key));
    return [...real, ...sampleRequests(now).filter((r) => !seen.has(r.key))]
      .map((r) => ({ ...r, told: told.includes(r.key) }))
      .sort((a, b) => b.at.localeCompare(a.at));
  }, [left, told, now]);
}
