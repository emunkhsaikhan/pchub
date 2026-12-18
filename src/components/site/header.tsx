import { Suspense } from "react";
import Link from "next/link";
import { CartButton } from "@/components/cart/cart-drawer";
import { categories, categoryGroups, products } from "@/data/catalog";
import { categoryCount, searchIndex } from "@/lib/catalog";
import { HeaderNav } from "./header-nav";
import { HeaderSearch } from "./header-search";
import type { MegaMenuData } from "./mega-menu";
import { NavBar } from "./nav-bar";
import { ThemeToggle } from "./theme-controls";

function megaMenuData(): MegaMenuData {
  const brandCounts = new Map<string, number>();
  for (const p of products) brandCounts.set(p.brand, (brandCounts.get(p.brand) ?? 0) + 1);
  return {
    groups: categoryGroups.map((group) => ({
      name: group.name,
      items: categories
        .filter((c) => c.group === group.id)
        .map((c) => ({ slug: c.slug, name: c.name, count: categoryCount(c.slug) })),
    })),
    // The brands with the most products.
    brands: [...brandCounts.entries()]
      .filter(([brand]) => brand !== "PCHUB")
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([brand]) => brand),
  };
}

export function Header() {
  return (
    // Sticky, with no bar behind it: the glass pills float over the page as it
    // scrolls. Clicks in the gaps between pills reach the page underneath.
    <header className="shell pointer-events-none sticky top-0 z-30 py-4 md:py-[22px]">
      <div className="header-row relative flex items-center justify-between gap-2 *:pointer-events-auto md:gap-4">
        <Link
          href="/"
          aria-label="PCHUB — нүүр хуудас"
          className="glass press flex h-12 shrink-0 items-center gap-2 rounded-full pr-3.5 pl-1.5 text-ink md:h-[60px] md:gap-2.5 md:pr-[22px] md:pl-2.5"
        >
          <span className="grid size-9 place-items-center rounded-full bg-btn font-mono text-xs font-medium text-btn-ink md:size-10 md:text-[13px]">
            PC
          </span>
          <span className="font-display text-[17px] font-bold tracking-[0.02em] md:text-[19px]">
            PCHUB
          </span>
        </Link>

        {/* Search + Nav group */}
        <div className="flex min-w-0 items-center gap-2.5 max-nav:ml-auto">
          <HeaderSearch index={searchIndex()} />
          {/* usePathname needs a boundary on routes with dynamic params. */}
          <Suspense fallback={<NavBar activeIndex={-1} />}>
            <HeaderNav menu={megaMenuData()} />
          </Suspense>
        </div>

        <div className="flex shrink-0 items-center gap-2 md:gap-2.5">
          <ThemeToggle />
          <CartButton />
        </div>
      </div>
    </header>
  );
}
