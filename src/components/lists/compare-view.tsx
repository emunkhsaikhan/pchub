"use client";

import { useState } from "react";
import Link from "next/link";
import { CardAction } from "@/components/product/product-actions";
import { Price, ProductMedia, StockLabel } from "@/components/product/product-bits";
import { AlertIcon, CloseIcon, CompareIcon, ExternalIcon } from "@/components/icons";
import type { Category, Product } from "@/data/catalog";
import { cn } from "@/lib/cn";
import { eloshapesUrl } from "@/lib/external-tools";
import { compareStore, toggleIn, useHydrated } from "@/lib/stores";
import { EmptyState } from "./wishlist-view";

/** Side by side: the same spec rows for up to four products; rows that differ are marked. */
export function CompareView({
  products,
  categories,
}: {
  products: Product[];
  categories: Pick<Category, "slug" | "name">[];
}) {
  const slugs = compareStore.use();
  const ready = useHydrated();
  const [onlyDiff, setOnlyDiff] = useState(false);
  if (!ready) return <div className="glass h-96 rounded-[28px] md:rounded-[36px]" />;

  const items = slugs
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p): p is Product => Boolean(p));

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<CompareIcon size={28} />}
        title="Харьцуулах бараа алга"
        text="Барааны карт дээрх харьцуулах товчийг дарж 4 хүртэл бараа нэмээрэй."
      />
    );
  }

  const mixed = new Set(items.map((p) => p.category)).size > 1;
  // Mice that EloShapes lists can be laid over each other there.
  const shapes = items.flatMap((p) => (p.eloshapes ? [p.eloshapes] : []));
  const labels = [...new Set(items.flatMap((p) => p.specs.map(([label]) => label)))];
  const rows = [
    { label: "Ангилал", values: items.map((p) => categories.find((c) => c.slug === p.category)?.name ?? "—") },
    { label: "Брэнд", values: items.map((p) => p.brand) },
    { label: "Баталгаа", values: items.map((p) => `${p.warrantyMonths} сар`) },
    ...labels.map((label) => ({
      label,
      values: items.map((p) => p.specs.find(([l]) => l === label)?.[1] ?? "—"),
    })),
  ].map((row) => ({ ...row, differs: new Set(row.values).size > 1 }));
  const shown = onlyDiff && items.length > 1 ? rows.filter((r) => r.differs) : rows;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-mute">
          <b className="font-semibold text-ink">{items.length}</b>/4 бараа
        </p>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {shapes.length > 0 && (
            <a
              href={eloshapesUrl(shapes)}
              target="_blank"
              rel="noreferrer"
              className="glass press flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium"
            >
              Хулганы хэлбэр харьцуулах
              <ExternalIcon size={15} className="text-mute" />
              <span className="sr-only">(EloShapes, шинэ цонхонд нээгдэнэ)</span>
            </a>
          )}
          {items.length > 1 && (
            <label className="glass flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-medium">
              <input
                type="checkbox"
                checked={onlyDiff}
                onChange={(e) => setOnlyDiff(e.target.checked)}
                className="size-4 accent-[var(--accent)]"
              />
              Зөвхөн ялгаатай
            </label>
          )}
          <button
            type="button"
            onClick={() => compareStore.set([])}
            className="glass press h-10 rounded-full px-4 text-sm font-medium"
          >
            Бүгдийг арилгах
          </button>
        </div>
      </div>

      {mixed && (
        <p className="flex items-center gap-2 rounded-[18px] bg-soft px-4 py-3 text-[13px]">
          <AlertIcon size={15} strokeWidth={2.6} className="shrink-0 text-accent" />
          Өөр ангиллын бараа зэрэгцүүлж байна. Нэг ангиллын бараа харьцуулахад илүү ойлгомжтой.
        </p>
      )}

      {/* Fixed-width columns: two products don't stretch to half the page each. */}
      <div className="glass w-fit max-w-full overflow-x-auto rounded-[28px] md:rounded-[36px]">
        <table
          className="table-fixed border-separate border-spacing-0 text-sm"
          style={{ width: `${9 + items.length * 15}rem` }}
        >
          <caption className="sr-only">Барааны харьцуулалт</caption>
          <thead>
            <tr>
              <th scope="col" className="w-36 p-4 max-md:sticky max-md:left-0 max-md:z-10 max-md:bg-bg/70 max-md:backdrop-blur-md">
                <span className="sr-only">Үзүүлэлт</span>
              </th>
              {items.map((p) => (
                <th key={p.slug} scope="col" className="w-60 p-3 align-top font-normal md:p-4">
                  <div className="relative flex flex-col gap-2.5 text-left">
                    <button
                      type="button"
                      aria-label={`${p.name}: харьцуулахаас хасах`}
                      onClick={() => toggleIn(compareStore, p.slug)}
                      className="glass press absolute top-2 right-2 z-10 grid size-8 place-items-center rounded-full"
                    >
                      <CloseIcon size={14} strokeWidth={2.4} />
                    </button>
                    <Link
                      href={`/product/${p.slug}`}
                      className="relative aspect-square overflow-hidden rounded-[20px] bg-glass"
                    >
                      <ProductMedia
                        image={p.image}
                        glyph={p.category}
                        sizes="220px"
                        className={p.image ? "scale-[1.1]" : undefined}
                        glyphClassName="size-14 md:size-16"
                      />
                    </Link>
                    <Link href={`/product/${p.slug}`} className="line-clamp-2 font-semibold hover:text-accent">
                      {p.name}
                    </Link>
                    <Price price={p.price} oldPrice={p.oldPrice} size="sm" />
                    <div className="flex items-center justify-between gap-2">
                      <StockLabel product={p} className="min-w-0" />
                      <CardAction product={p} />
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.label} className={cn(row.differs && items.length > 1 && "bg-teal-soft/60")}>
                <th
                  scope="row"
                  className="border-t border-ink/8 p-3 text-left font-normal text-mute max-md:sticky max-md:left-0 max-md:bg-bg/70 max-md:backdrop-blur-md md:px-4"
                >
                  <span className="flex items-center gap-2">
                    {row.differs && items.length > 1 && (
                      <span className="size-1.5 shrink-0 rounded-full bg-teal" aria-hidden="true" />
                    )}
                    {row.label}
                    {row.differs && items.length > 1 && <span className="sr-only">(ялгаатай)</span>}
                  </span>
                </th>
                {row.values.map((value, i) => (
                  <td key={items[i].slug} className="border-t border-ink/8 p-3 font-medium md:px-4">
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
