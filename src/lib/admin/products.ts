"use client";

import { useMemo } from "react";
import { products as catalog, type Product } from "@/data/catalog";
import { createStore } from "@/lib/stores";

/*
 * The admin's product list. Until the backend exists it is the sample
 * catalog plus whatever was added, changed or deleted in this browser; the
 * shop pages still show the sample catalog only. Later these functions call
 * the shop API and the screens that use them stay the same.
 */

export type AdminProduct = Product & {
  /** False keeps it out of the shop: a draft. */
  published: boolean;
  /** Uploaded photos as keys into the browser's image store; the first is the cover. */
  photos: string[];
  updatedAt?: string;
};

type Edits = {
  /** Added or changed products, by slug. */
  saved: Record<string, AdminProduct>;
  /** Sample-catalog products that were deleted. */
  removed: string[];
};

const NO_EDITS: Edits = { saved: {}, removed: [] };

const editsStore = createStore<Edits>("pchub-admin-products", NO_EDITS, (v): v is Edits => {
  const edits = v as Edits | null;
  return (
    typeof edits === "object" &&
    edits !== null &&
    typeof edits.saved === "object" &&
    edits.saved !== null &&
    Array.isArray(edits.removed)
  );
});

const catalogSlugs = new Set(catalog.map((p) => p.slug));

/** New products first, newest on top; then the catalog in its own order. */
function merge(edits: Edits): AdminProduct[] {
  const removed = new Set(edits.removed);
  const added = Object.values(edits.saved)
    .filter((p) => !catalogSlugs.has(p.slug))
    .sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));
  const existing = catalog
    .filter((p) => !removed.has(p.slug))
    .map((p): AdminProduct => edits.saved[p.slug] ?? { ...p, published: true, photos: [] });
  return [...added, ...existing];
}

export function useAdminProducts(): AdminProduct[] {
  const edits = editsStore.use();
  return useMemo(() => merge(edits), [edits]);
}

export function listProducts(): AdminProduct[] {
  return merge(editsStore.get());
}

export function saveProduct(product: AdminProduct) {
  editsStore.update((edits) => ({
    removed: edits.removed.filter((slug) => slug !== product.slug),
    saved: { ...edits.saved, [product.slug]: { ...product, updatedAt: new Date().toISOString() } },
  }));
}

/** Changes a few fields of one product: stock, price, published. */
export function patchProduct(slug: string, patch: Partial<AdminProduct>) {
  const current = listProducts().find((p) => p.slug === slug);
  if (current) saveProduct({ ...current, ...patch });
}

/** Deletes a product and returns a function that puts it back. */
export function removeProduct(slug: string): () => void {
  const before = listProducts().find((p) => p.slug === slug);
  editsStore.update((edits) => {
    const saved = { ...edits.saved };
    delete saved[slug];
    return { saved, removed: catalogSlugs.has(slug) ? [...edits.removed, slug] : edits.removed };
  });
  // Its photos stay in the image store, so undo brings them back too.
  return () => {
    if (before) saveProduct(before);
  };
}

/** Throws away every change made in this browser. */
export function resetProducts() {
  editsStore.set(NO_EDITS);
}

export function blankProduct(): AdminProduct {
  return {
    slug: "",
    name: "",
    brand: "",
    category: "mouse",
    price: 0,
    stock: 1,
    summary: "",
    specs: [],
    facets: {},
    warrantyMonths: 12,
    addedAt: "",
    popularity: 50,
    published: true,
    photos: [],
  };
}

/** A copy to start a similar product from: a draft with a new address. */
export function copyOf(product: AdminProduct, taken: Iterable<string>): AdminProduct {
  const name = `${product.name} (хуулбар)`;
  return { ...product, name, slug: uniqueSlug(name, taken), published: false, addedAt: "", tags: [] };
}

// ── What a product still needs ─────────────────────────────────────────

export const hasPhoto = (p: Pick<AdminProduct, "photos" | "image">) =>
  p.photos.length > 0 || Boolean(p.image);

/** Shown to buyers: published, with a price. */
export const isLive = (p: AdminProduct) => p.published && p.price > 0;

// ── Addresses ─────────────────────────────────────────────────────────

const CYRILLIC: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "i",
  к: "k", л: "l", м: "m", н: "n", о: "o", ө: "u", п: "p", р: "r", с: "s", т: "t", у: "u",
  ү: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "y", ь: "", э: "e",
  ю: "yu", я: "ya",
};

/** "ATK A9 Air · Цагаан" → "atk-a9-air-tsagaan": the readable part of a product's address. */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[а-яёөү]/g, (letter) => CYRILLIC[letter] ?? "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

/** The name as an address, with -2, -3… added if another product already has it. */
export function uniqueSlug(name: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  const base = slugify(name) || "baraa";
  let slug = base;
  for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}
