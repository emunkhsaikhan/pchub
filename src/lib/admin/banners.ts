"use client";

import { createStore } from "@/lib/stores";

/*
 * The home page's banner slots. Until the backend exists, changes are kept in
 * this browser and the home page still shows the files in public/images/hero.
 */

export type Banner = {
  id: string;
  /** What the banner is about; read out by screen readers. */
  title: string;
  /** Where a click on the banner goes. */
  href: string;
  /** Hidden banners stay in the list but are not shown. */
  active: boolean;
  /** A file that ships with the site. */
  src?: string;
  /** An uploaded picture: its key in the browser's image store. */
  photo?: string;
};

/** The hero has room for this many banners. */
export const BANNER_LIMIT = 8;

/** 1440 × 380, the hero's frame at full width. */
export const BANNER_RATIO = 1440 / 380;

const initial: Banner[] = [
  { id: "hero-1", title: "Тоглоомын булан", href: "/catalog", active: true, src: "/images/hero/1.jpg" },
];

export const bannersStore = createStore<Banner[]>(
  "pchub-admin-banners",
  initial,
  (v): v is Banner[] => Array.isArray(v),
);

export function resetBanners() {
  bannersStore.set(initial);
}
