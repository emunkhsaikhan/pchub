"use client";

import { useSyncExternalStore } from "react";

/*
 * Shopper state kept in the browser: cart, wishlist, compare list, recently
 * viewed, back-in-stock requests and placed orders. Each store syncs across
 * tabs. The server always renders the empty value; the saved value replaces
 * it right after hydration.
 *
 * Temporary for the demo: once the backend exists, orders and back-in-stock
 * requests go to the API, and a signed-in shopper's cart and wishlist follow
 * them across devices.
 */

export function createStore<T>(key: string, empty: T, isValid: (value: unknown) => value is T) {
  let cache: T | undefined;
  const listeners = new Set<() => void>();

  function get(): T {
    if (cache === undefined) {
      try {
        const raw = localStorage.getItem(key);
        const parsed: unknown = raw ? JSON.parse(raw) : empty;
        cache = isValid(parsed) ? parsed : empty;
      } catch {
        cache = empty;
      }
    }
    return cache;
  }

  function set(next: T) {
    cache = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Storage full or unavailable: the change still holds for this visit.
    }
    for (const listener of listeners) listener();
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key) return;
      cache = undefined;
      listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  return {
    get,
    set,
    update: (fn: (current: T) => T) => set(fn(get())),
    use: () => useSyncExternalStore(subscribe, get, () => empty),
  };
}

const isArray = (v: unknown): v is never[] => Array.isArray(v);
const isStringArray = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === "string");

// ── Cart ───────────────────────────────────────────────────────────────

/** A cart line keeps what was shown when it was added; checkout re-prices on the server later. */
export type CartLine = {
  slug: string;
  name: string;
  price: number;
  image?: string;
  glyph: string;
  qty: number;
  maxQty: number;
  preorder?: string;
};

const EMPTY_CART: CartLine[] = [];
export const cartStore = createStore<CartLine[]>("pchub-cart", EMPTY_CART, (v): v is CartLine[] =>
  isArray(v),
);

export function addToCart(line: Omit<CartLine, "qty">, qty = 1) {
  cartStore.update((lines) => {
    const existing = lines.find((l) => l.slug === line.slug);
    if (existing) {
      return lines.map((l) =>
        l.slug === line.slug ? { ...l, ...line, qty: Math.min(l.qty + qty, line.maxQty) } : l,
      );
    }
    return [...lines, { ...line, qty: Math.min(qty, line.maxQty) }];
  });
}

export function setCartQty(slug: string, qty: number) {
  cartStore.update((lines) =>
    qty <= 0
      ? lines.filter((l) => l.slug !== slug)
      : lines.map((l) => (l.slug === slug ? { ...l, qty: Math.min(qty, l.maxQty) } : l)),
  );
}

export function clearCart() {
  cartStore.set(EMPTY_CART);
}

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty, 0);
export const cartTotal = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty * l.price, 0);

// ── Wishlist, compare, recently viewed ────────────────────────────────

const EMPTY_LIST: string[] = [];

export const wishlistStore = createStore("pchub-wishlist", EMPTY_LIST, isStringArray);
export const compareStore = createStore("pchub-compare", EMPTY_LIST, isStringArray);
export const recentStore = createStore("pchub-recent", EMPTY_LIST, isStringArray);

export const COMPARE_LIMIT = 4;

export function toggleIn(store: typeof wishlistStore, slug: string, limit?: number) {
  store.update((list) => {
    if (list.includes(slug)) return list.filter((s) => s !== slug);
    const next = [...list, slug];
    // Over the limit, the oldest pick drops off.
    return limit && next.length > limit ? next.slice(next.length - limit) : next;
  });
}

export function rememberViewed(slug: string) {
  recentStore.update((list) => [slug, ...list.filter((s) => s !== slug)].slice(0, 8));
}

// ── PC builder: slot → product slug ─────────────────────────────────

const EMPTY_BUILD: Record<string, string> = {};
export const buildStore = createStore<Record<string, string>>(
  "pchub-build",
  EMPTY_BUILD,
  (v): v is Record<string, string> =>
    typeof v === "object" && v !== null && !Array.isArray(v) &&
    Object.values(v).every((x) => typeof x === "string"),
);

// ── Back-in-stock requests ────────────────────────────────────────────

export type NotifyRequest = { slug: string; phone: string; at: string };
const EMPTY_NOTIFY: NotifyRequest[] = [];
export const notifyStore = createStore<NotifyRequest[]>("pchub-notify", EMPTY_NOTIFY, (v): v is NotifyRequest[] =>
  isArray(v),
);

// ── Orders ─────────────────────────────────────────────────────────────

export type Order = {
  id: string;
  at: string;
  lines: CartLine[];
  subtotal: number;
  delivery: number;
  total: number;
  payment: "qpay" | "storepay" | "transfer";
  customer: { name: string; phone: string; email?: string };
  shipping: { method: "delivery" | "pickup"; district?: string; address?: string };
  note?: string;
};
const EMPTY_ORDERS: Order[] = [];
export const orderStore = createStore<Order[]>("pchub-orders", EMPTY_ORDERS, (v): v is Order[] =>
  isArray(v),
);

// ── UI: cart drawer ────────────────────────────────────────────────────

let drawerOpen = false;
const drawerListeners = new Set<() => void>();

export function setCartOpen(open: boolean) {
  drawerOpen = open;
  for (const l of drawerListeners) l();
}

export function useCartOpen() {
  return useSyncExternalStore(
    (l) => {
      drawerListeners.add(l);
      return () => drawerListeners.delete(l);
    },
    () => drawerOpen,
    () => false,
  );
}

// ── Hydration ──────────────────────────────────────────────────────────

const noop = () => () => {};
/**
 * False while the server renders and during hydration, true afterwards.
 * Pages whose content lives in localStorage wait for it rather than flash
 * an empty state.
 */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}
