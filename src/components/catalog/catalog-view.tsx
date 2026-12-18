"use client";

import { useMemo, useState, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronDownIcon, CloseIcon, FilterIcon } from "@/components/icons";
import { ProductCard } from "@/components/product/product-card";
import { Sheet } from "@/components/ui/sheet";
import type { Facet, Product } from "@/data/catalog";
import { cn } from "@/lib/cn";
import {
  countValues,
  discountPercent,
  filterProducts,
  sortOptions,
  statusOptions,
  stockState,
  type ListingQuery,
  type SortKey,
  type StatusFilter,
} from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

const PRICE_PRESETS: { label: string; min?: number; max?: number }[] = [
  { label: "100,000₮ хүртэл", max: 100_000 },
  { label: "100k – 300k", min: 100_000, max: 300_000 },
  { label: "300k – 1 сая", min: 300_000, max: 1_000_000 },
  { label: "1 саяас дээш", min: 1_000_000 },
];

const list = (value: string | null) => (value ? value.split(",").filter(Boolean) : []);
const num = (value: string | null) => {
  const n = value ? Number(value) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

/** Filters live in the address, so a filtered view can be shared or bookmarked. */
function readQuery(params: URLSearchParams, facets: Facet[]): ListingQuery {
  const sort = params.get("sort") as SortKey | null;
  return {
    q: params.get("q")?.trim() || undefined,
    brands: list(params.get("brand")),
    status: list(params.get("status")).filter((s): s is StatusFilter =>
      statusOptions.some((o) => o.key === s),
    ),
    min: num(params.get("min")),
    max: num(params.get("max")),
    facets: Object.fromEntries(facets.map((f) => [f.key, list(params.get(`f.${f.key}`))])),
    sort: sortOptions.some((o) => o.key === sort) ? (sort as SortKey) : "popular",
  };
}

/**
 * The product listing with filters and sorting. Gets every product of the
 * category from the server and filters in the browser, which is plenty for a
 * catalog this size; a large catalog would filter on the server instead.
 */
export function CatalogView({ products, facets }: { products: Product[]; facets: Facet[] }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const query = useMemo(() => readQuery(new URLSearchParams(params), facets), [params, facets]);
  const results = useMemo(() => filterProducts(products, query), [products, query]);
  const [filtersOpen, setFiltersOpen] = useState(false);

  /** Changes the address without a server round trip; useSearchParams follows it. */
  function update(change: (next: URLSearchParams) => void) {
    const next = new URLSearchParams(params);
    change(next);
    const search = next.toString();
    window.history.replaceState(null, "", search ? `${pathname}?${search}` : pathname);
  }

  function toggleListParam(key: string, value: string) {
    update((next) => {
      const values = list(next.get(key));
      const updated = values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
      if (updated.length) next.set(key, updated.join(","));
      else next.delete(key);
    });
  }

  function setPrice(min?: number, max?: number) {
    update((next) => {
      if (min != null) next.set("min", String(min));
      else next.delete("min");
      if (max != null) next.set("max", String(max));
      else next.delete("max");
    });
  }

  function clearAll() {
    update((next) => {
      for (const key of [...next.keys()]) if (key !== "sort" && key !== "q") next.delete(key);
    });
  }

  const chips: { label: string; remove: () => void }[] = [
    ...query.status.map((s) => ({
      label: statusOptions.find((o) => o.key === s)?.label ?? s,
      remove: () => toggleListParam("status", s),
    })),
    ...query.brands.map((b) => ({ label: b, remove: () => toggleListParam("brand", b) })),
    ...facets.flatMap((f) =>
      query.facets[f.key].map((v) => ({ label: v, remove: () => toggleListParam(`f.${f.key}`, v) })),
    ),
    ...(query.min != null || query.max != null
      ? [
          {
            label: `${query.min != null ? formatPrice(query.min) : "0₮"} – ${query.max != null ? formatPrice(query.max) : "∞"}`,
            remove: () => setPrice(),
          },
        ]
      : []),
  ];

  const panel = (
    <FilterPanel
      products={products}
      facets={facets}
      query={query}
      onToggle={toggleListParam}
      onPrice={setPrice}
    />
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-8">
      {/* Sidebar on large screens. */}
      <aside className="max-lg:hidden">
        <div className="glass sticky top-[7.5rem] max-h-[calc(100dvh-9rem)] overflow-y-auto rounded-[28px] p-5 [scrollbar-width:thin]">
          {panel}
        </div>
      </aside>

      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-mute" aria-live="polite">
            {query.q && (
              <>
                «<span className="font-semibold text-ink">{query.q}</span>» ·{" "}
              </>
            )}
            <span className="font-semibold text-ink tabular-nums">{results.length}</span> бараа
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="glass press flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium lg:hidden"
            >
              <FilterIcon size={17} />
              Шүүлтүүр
              {chips.length > 0 && (
                <span className="grid size-5 place-items-center rounded-full bg-btn text-[11px] font-semibold text-btn-ink">
                  {chips.length}
                </span>
              )}
            </button>
            <label className="glass relative flex h-11 items-center rounded-full pr-3 pl-4 text-sm font-medium">
              <span className="sr-only">Эрэмбэлэх</span>
              <select
                value={query.sort}
                onChange={(event) =>
                  update((next) => {
                    if (event.target.value === "popular") next.delete("sort");
                    else next.set("sort", event.target.value);
                  })
                }
                className="cursor-pointer appearance-none bg-transparent pr-6 outline-none"
              >
                {sortOptions.map((o) => (
                  <option key={o.key} value={o.key}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDownIcon size={16} className="pointer-events-none absolute right-3.5 text-mute" />
            </label>
          </div>
        </div>

        {chips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.remove}
                aria-label={`${chip.label} шүүлтүүрийг хасах`}
                className="glass-inset press flex h-8 items-center gap-1.5 rounded-full pr-2.5 pl-3.5 text-[13px] font-medium"
              >
                {chip.label}
                <CloseIcon size={13} strokeWidth={2.4} className="text-mute" />
              </button>
            ))}
            <button type="button" onClick={clearAll} className="px-2 text-[13px] font-medium text-accent">
              Бүгдийг арилгах
            </button>
          </div>
        )}

        {results.length === 0 ? (
          <div className="glass flex flex-col items-center gap-3 rounded-[28px] px-6 py-16 text-center">
            <p className="text-[15px] font-semibold">Илэрц олдсонгүй</p>
            <p className="max-w-sm text-sm text-mute">
              Шүүлтүүрээ багасгаж үзээрэй, эсвэл бидэнтэй холбогдвол захиалгаар оруулж ирж болно.
            </p>
            {chips.length > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="press mt-2 rounded-full bg-btn px-5 py-2.5 text-sm font-semibold text-btn-ink"
              >
                Шүүлтүүр арилгах
              </button>
            )}
          </div>
        ) : (
          <ProductGrid products={results} />
        )}
      </div>

      <Sheet open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Шүүлтүүр">
        <div className="overflow-y-auto px-5 pb-4">{panel}</div>
        <div className="flex gap-2 border-t border-ink/8 px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={clearAll}
            className="glass-inset press h-12 rounded-full px-5 text-sm font-medium"
          >
            Арилгах
          </button>
          <button
            type="button"
            onClick={() => setFiltersOpen(false)}
            className="press h-12 flex-1 rounded-full bg-btn text-[15px] font-semibold text-btn-ink"
          >
            {results.length} бараа харах
          </button>
        </div>
      </Sheet>
    </div>
  );
}

/** Product cards; `wide` adds a fourth column on large screens (no filter sidebar). */
export function ProductGrid({ products, wide }: { products: Product[]; wide?: boolean }) {
  return (
    <div className={cn("grid grid-cols-2 gap-3 md:gap-4", wide ? "lg:grid-cols-4" : "xl:grid-cols-3")}>
      {products.map((product, i) => (
        <ProductCard key={product.slug} product={product} priority={i < 4} />
      ))}
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details open className="group border-b border-ink/8 py-4 first:pt-0 last:border-0 last:pb-0">
      <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDownIcon
          size={16}
          className="text-mute transition-transform duration-200 ease-out group-open:rotate-180"
        />
      </summary>
      <div className="flex flex-col gap-1 pt-3">{children}</div>
    </details>
  );
}

function CheckRow({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-1 py-1.5 text-sm hover:text-accent">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="size-4 shrink-0 cursor-pointer accent-[var(--accent)]"
      />
      <span className="flex-1">{label}</span>
      <span className="font-mono text-[11px] text-mute tabular-nums">{count}</span>
    </label>
  );
}

function FilterPanel({
  products,
  facets,
  query,
  onToggle,
  onPrice,
}: {
  products: Product[];
  facets: Facet[];
  query: ListingQuery;
  onToggle: (key: string, value: string) => void;
  onPrice: (min?: number, max?: number) => void;
}) {
  const statusCounts: Record<StatusFilter, number> = {
    instock: products.filter((p) => p.stock > 0).length,
    sale: products.filter((p) => discountPercent(p) != null).length,
    new: products.filter((p) => p.tags?.includes("new")).length,
    preorder: products.filter((p) => stockState(p) === "preorder").length,
  };
  const brands = countValues(products, (p) => p.brand);

  return (
    <div className="flex flex-col">
      <FilterGroup title="Төлөв">
        {statusOptions
          .filter((o) => statusCounts[o.key] > 0)
          .map((o) => (
            <CheckRow
              key={o.key}
              label={o.label}
              count={statusCounts[o.key]}
              checked={query.status.includes(o.key)}
              onChange={() => onToggle("status", o.key)}
            />
          ))}
      </FilterGroup>

      <FilterGroup title="Үнэ">
        <PriceInputs key={`${query.min}-${query.max}`} min={query.min} max={query.max} onApply={onPrice} />
        <div className="flex flex-wrap gap-1.5 pt-2">
          {PRICE_PRESETS.map((preset) => {
            const active = query.min === preset.min && query.max === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={active}
                onClick={() => (active ? onPrice() : onPrice(preset.min, preset.max))}
                className={cn(
                  "press rounded-full px-3 py-1.5 text-xs font-medium",
                  active ? "bg-btn text-btn-ink" : "glass-inset",
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      {brands.length > 1 && (
        <FilterGroup title="Брэнд">
          {brands.map(({ value, count }) => (
            <CheckRow
              key={value}
              label={value}
              count={count}
              checked={query.brands.includes(value)}
              onChange={() => onToggle("brand", value)}
            />
          ))}
        </FilterGroup>
      )}

      {facets.map((facet) => {
        const values = countValues(products, (p) => p.facets[facet.key]);
        if (values.length < 2) return null;
        return (
          <FilterGroup key={facet.key} title={facet.label}>
            {values.map(({ value, count }) => (
              <CheckRow
                key={value}
                label={value}
                count={count}
                checked={query.facets[facet.key]?.includes(value) ?? false}
                onChange={() => onToggle(`f.${facet.key}`, value)}
              />
            ))}
          </FilterGroup>
        );
      })}
    </div>
  );
}

/** Min / max fields; applied on Enter or when the field loses focus. */
function PriceInputs({
  min,
  max,
  onApply,
}: {
  min?: number;
  max?: number;
  onApply: (min?: number, max?: number) => void;
}) {
  const [low, setLow] = useState(min?.toString() ?? "");
  const [high, setHigh] = useState(max?.toString() ?? "");

  function apply() {
    const a = low ? Number(low) : undefined;
    const b = high ? Number(high) : undefined;
    if (a !== min || b !== max) onApply(a, b);
  }

  const field =
    "no-spin glass-inset h-10 w-full min-w-0 rounded-full px-3.5 text-sm tabular-nums outline-none focus-visible:outline-2 focus-visible:outline-[var(--focus)]";
  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}
    >
      <input
        type="number"
        inputMode="numeric"
        min={0}
        step={1000}
        placeholder="Доод"
        aria-label="Доод үнэ"
        value={low}
        onChange={(event) => setLow(event.target.value)}
        onBlur={apply}
        className={field}
      />
      <span className="text-mute">–</span>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        step={1000}
        placeholder="Дээд"
        aria-label="Дээд үнэ"
        value={high}
        onChange={(event) => setHigh(event.target.value)}
        onBlur={apply}
        className={field}
      />
    </form>
  );
}
