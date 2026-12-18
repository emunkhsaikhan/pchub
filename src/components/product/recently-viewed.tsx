"use client";

import Link from "next/link";
import type { SearchEntry } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { recentStore } from "@/lib/stores";
import { ProductMedia } from "./product-bits";

/** Products this shopper looked at before, newest first; the current one left out. */
export function RecentlyViewed({ index, current }: { index: SearchEntry[]; current: string }) {
  const slugs = recentStore.use().filter((s) => s !== current).slice(0, 6);
  const items = slugs
    .map((slug) => index.find((entry) => entry.slug === slug))
    .filter((entry): entry is SearchEntry => Boolean(entry));
  if (items.length === 0) return null;

  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-display text-xl font-bold tracking-[-0.02em] md:text-2xl">Сүүлд үзсэн</h2>
      <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
        {items.map((item) => (
          <li key={item.slug} className="w-[13.5rem] shrink-0 snap-start">
            <Link
              href={`/product/${item.slug}`}
              className="glass lift flex items-center gap-3 rounded-[22px] p-2 pr-3"
            >
              <span className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-glass">
                <ProductMedia
                  image={item.image}
                  glyph={item.glyph}
                  sizes="64px"
                  className={item.image ? "scale-[1.14]" : undefined}
                  glyphClassName="size-8 md:size-8"
                />
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="line-clamp-2 text-[13px] leading-snug font-medium">{item.name}</span>
                <span className="text-[13px] font-semibold tabular-nums">{formatPrice(item.price)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
