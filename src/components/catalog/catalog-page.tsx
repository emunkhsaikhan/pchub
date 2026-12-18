import { Suspense } from "react";
import Link from "next/link";
import { CategoryGlyph } from "@/components/icons";
import { categories, type Category } from "@/data/catalog";
import { cn } from "@/lib/cn";
import { categoryCount, productsIn } from "@/lib/catalog";
import { CatalogView, ProductGrid } from "./catalog-view";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Байршил" className="font-mono text-xs text-mute">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden="true">/</span>}
            {item.href ? (
              <Link href={item.href} className="hover:text-ink">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** A listing page: heading, category chips, then filters and products. */
export function CatalogPage({ category }: { category?: Category }) {
  const products = productsIn(category?.slug);
  const title = category?.name ?? "Бүх бараа";

  return (
    <div className="shell flex flex-col gap-6 pt-6 pb-4 md:gap-7 md:pt-8">
      <div className="flex flex-col gap-2">
        <Breadcrumbs
          items={
            category
              ? [{ label: "Нүүр", href: "/" }, { label: "Ангилал", href: "/catalog" }, { label: title }]
              : [{ label: "Нүүр", href: "/" }, { label: "Ангилал" }]
          }
        />
        <h1 className="font-display text-[30px] leading-tight font-bold tracking-[-0.02em] md:text-[38px]">
          {title}
        </h1>
      </div>

      {/* Every category, as a swipeable row. */}
      <nav aria-label="Ангилал" className="-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        <ul className="flex gap-2">
          <li>
            <CategoryChip href="/catalog" active={!category} label="Бүгд" />
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <CategoryChip
                href={`/catalog/${c.slug}`}
                active={category?.slug === c.slug}
                label={c.name}
                count={categoryCount(c.slug)}
                glyph={c.slug}
              />
            </li>
          ))}
        </ul>
      </nav>

      {/* Filters read the address, which is only known in the browser on a
          prerendered page. Until then the full, unfiltered list shows. */}
      <Suspense fallback={<ProductGrid products={products} />}>
        <CatalogView products={products} facets={category?.facets ?? []} />
      </Suspense>
    </div>
  );
}

/** Stands in while a category page streams in; mirrors its layout to avoid a jump. */
export function CatalogSkeleton() {
  return (
    <div aria-hidden="true" className="shell flex flex-col gap-6 pt-6 pb-4 md:gap-7 md:pt-8">
      <div className="flex flex-col gap-3">
        <div className="h-3 w-32 rounded-full bg-ink/8" />
        <div className="h-9 w-56 rounded-full bg-ink/8 md:h-11" />
      </div>
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="glass h-10 w-28 shrink-0 rounded-full" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-8">
        <div className="glass h-[28rem] rounded-[28px] max-lg:hidden" />
        <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="glass aspect-[3/4.4] rounded-[26px] md:rounded-[34px]" />
          ))}
        </div>
      </div>
    </div>
  );
}

function CategoryChip({
  href,
  label,
  active,
  count,
  glyph,
}: {
  href: string;
  label: string;
  active: boolean;
  count?: number;
  glyph?: Category["slug"];
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "press flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap",
        active ? "bg-btn text-btn-ink" : "glass",
      )}
    >
      {glyph && <CategoryGlyph name={glyph} size={17} strokeWidth={3.6} className={active ? "" : "text-accent"} />}
      {label}
      {count != null && <span className="font-mono text-[11px] opacity-60">{count}</span>}
    </Link>
  );
}
