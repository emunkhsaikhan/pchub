import {
  categories,
  products,
  type Category,
  type CategorySlug,
  type Product,
} from "@/data/catalog";

/*
 * Catalog queries. Today they read the sample data; once the shop API exists
 * these become its calls, and the pages that use them stay the same.
 */

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function productsIn(category?: CategorySlug): Product[] {
  return category ? products.filter((p) => p.category === category) : products;
}

export function categoryCount(slug: CategorySlug): number {
  return products.filter((p) => p.category === slug).length;
}

export function newestProducts(limit: number): Product[] {
  return [...products]
    .filter((p) => p.category !== "pc")
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt) || b.popularity - a.popularity)
    .slice(0, limit);
}

/** Same category, closest in price first. */
export function similarProducts(product: Product, limit = 4): Product[] {
  return products
    .filter((p) => p.category === product.category && p.slug !== product.slug)
    .sort((a, b) => Math.abs(a.price - product.price) - Math.abs(b.price - product.price))
    .slice(0, limit);
}

// ── Stock and pricing ──────────────────────────────────────────────────

export type StockState = "in" | "low" | "preorder" | "out";

/** Five or fewer left counts as low stock. */
export const LOW_STOCK = 5;

export function stockState(p: Pick<Product, "stock" | "preorder">): StockState {
  if (p.stock > LOW_STOCK) return "in";
  if (p.stock > 0) return "low";
  return p.preorder ? "preorder" : "out";
}

/** Whether it can go in the cart: in stock, or orderable from the supplier. */
export function canBuy(p: Pick<Product, "stock" | "preorder">): boolean {
  return stockState(p) !== "out";
}

/** Most units one order may take. Pre-orders are capped at a sensible number. */
export function maxQty(p: Pick<Product, "stock" | "preorder">): number {
  return p.stock > 0 ? p.stock : p.preorder ? 5 : 0;
}

export function discountPercent(p: Pick<Product, "price" | "oldPrice">): number | null {
  if (!p.oldPrice || p.oldPrice <= p.price) return null;
  return Math.round((1 - p.price / p.oldPrice) * 100);
}

/** Storepay splits a purchase into four interest-free payments, 15 days apart. */
export function storepayParts(total: number) {
  const part = Math.ceil(total / 4);
  return [
    { label: "Өнөөдөр", amount: part },
    { label: "15 хоногийн дараа", amount: part },
    { label: "30 хоногийн дараа", amount: part },
    { label: "45 хоногийн дараа", amount: total - part * 3 },
  ];
}

// ── Listing: filters and sorting ──────────────────────────────────────

export type SortKey = "popular" | "new" | "price-asc" | "price-desc";

export const sortOptions: { key: SortKey; label: string }[] = [
  { key: "popular", label: "Эрэлттэй" },
  { key: "new", label: "Шинэ нь эхэндээ" },
  { key: "price-asc", label: "Үнэ: багаас их" },
  { key: "price-desc", label: "Үнэ: ихээс бага" },
];

export type StatusFilter = "new" | "sale" | "instock" | "preorder";

export const statusOptions: { key: StatusFilter; label: string }[] = [
  { key: "instock", label: "Бэлэн байгаа" },
  { key: "sale", label: "Хямдралтай" },
  { key: "new", label: "Шинэ" },
  { key: "preorder", label: "Захиалгаар" },
];

export type ListingQuery = {
  q?: string;
  brands: string[];
  status: StatusFilter[];
  min?: number;
  max?: number;
  /** Spec filter key → accepted values. */
  facets: Record<string, string[]>;
  sort: SortKey;
};

function normalize(text: string) {
  return text.toLocaleLowerCase("mn").replace(/\s+/g, " ").trim();
}

export function matchesSearch(p: Product, q: string): boolean {
  const words = normalize(q).split(" ").filter(Boolean);
  if (words.length === 0) return true;
  const haystack = normalize(
    [p.name, p.brand, p.summary, getCategory(p.category)?.name ?? "", p.category].join(" "),
  );
  return words.every((w) => haystack.includes(w));
}

export function filterProducts(list: Product[], query: ListingQuery): Product[] {
  const result = list.filter((p) => {
    if (query.q && !matchesSearch(p, query.q)) return false;
    if (query.brands.length && !query.brands.includes(p.brand)) return false;
    if (query.min != null && p.price < query.min) return false;
    if (query.max != null && p.price > query.max) return false;
    for (const status of query.status) {
      if (status === "new" && !p.tags?.includes("new")) return false;
      if (status === "sale" && discountPercent(p) == null) return false;
      if (status === "instock" && p.stock === 0) return false;
      if (status === "preorder" && stockState(p) !== "preorder") return false;
    }
    for (const [key, values] of Object.entries(query.facets)) {
      if (values.length && !values.includes(p.facets[key] ?? "")) return false;
    }
    return true;
  });
  return sortProducts(result, query.sort);
}

export function sortProducts(list: Product[], sort: SortKey): Product[] {
  const sorted = [...list];
  // Whatever the order, items that cannot be bought go last.
  const sellable = (p: Product) => (canBuy(p) ? 0 : 1);
  sorted.sort((a, b) => {
    const s = sellable(a) - sellable(b);
    if (s) return s;
    switch (sort) {
      case "new":
        return b.addedAt.localeCompare(a.addedAt) || b.popularity - a.popularity;
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      default:
        return b.popularity - a.popularity;
    }
  });
  return sorted;
}

/** Values present in a list, with counts: the options a filter offers. */
export function countValues(list: Product[], pick: (p: Product) => string | undefined) {
  const counts = new Map<string, number>();
  for (const p of list) {
    const v = pick(p);
    if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], "mn", { numeric: true }))
    .map(([value, count]) => ({ value, count }));
}

// ── Search index for the header ────────────────────────────────────────

export type SearchEntry = {
  slug: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  image?: string;
  glyph: CategorySlug;
};

export function searchIndex(): SearchEntry[] {
  return products.map((p) => ({
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    category: getCategory(p.category)?.name ?? p.category,
    price: p.price,
    image: p.image,
    glyph: p.category,
  }));
}
