"use client";

import Link from "next/link";
import { ArrowRightIcon, CategoryGlyph } from "@/components/icons";
import type { GlyphName } from "@/data/catalog";
import { cn } from "@/lib/cn";

export type MegaMenuData = {
  groups: { name: string; items: { slug: GlyphName; name: string; count: number }[] }[];
  brands: string[];
};

/**
 * The category panel that drops from the header while "Ангилал" is hovered
 * (desktop with a mouse). Touch and keyboard users reach the same links on
 * /catalog, so the panel is a shortcut and stays inert while closed.
 */
export function MegaMenu({
  data,
  open,
  onPointerEnter,
  onPointerLeave,
  onNavigate,
}: {
  data: MegaMenuData;
  open: boolean;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
  onNavigate: () => void;
}) {
  // Short groups share a column (gear + ready PCs); a long one spans two.
  const columns: { groups: MegaMenuData["groups"]; wide: boolean }[] = [];
  for (const group of data.groups) {
    const last = columns.at(-1);
    const lastCount = last?.groups.reduce((n, g) => n + g.items.length, 0) ?? 0;
    if (last && !last.wide && group.items.length <= 4 && lastCount + group.items.length <= 6) {
      last.groups.push(group);
    } else {
      columns.push({ groups: [group], wide: group.items.length > 4 });
    }
  }

  return (
    <div
      inert={!open}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className={cn(
        // Bridges the gap under the nav, so the pointer can travel into the panel.
        "absolute inset-x-0 top-full z-30 pt-3 max-nav:hidden",
        "transition-[opacity,translate] ease-out motion-reduce:translate-y-0",
        open
          ? "translate-y-0 opacity-100 duration-200"
          : "pointer-events-none -translate-y-1.5 opacity-0 duration-150",
      )}
    >
      <div
        className="glass grid gap-8 rounded-[32px] p-7 text-ink"
        style={{
          gridTemplateColumns: `${columns.map((c) => (c.wide ? "minmax(0,2fr)" : "minmax(0,1fr)")).join(" ")} 15rem`,
        }}
      >
        {columns.map((column) => (
          <div key={column.groups[0].name} className="flex flex-col gap-6">
            {column.groups.map((group) => (
              <div key={group.name} className="flex flex-col gap-3">
                <h3 className="font-mono text-xs text-mute">{group.name}</h3>
                <ul className={cn("grid gap-1", column.wide && "grid-cols-2")}>
                  {group.items.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={`/catalog/${item.slug}`}
                        onClick={onNavigate}
                        className="group flex items-center gap-2.5 rounded-2xl px-2 py-2 transition-colors duration-150 hover:bg-ink/6"
                      >
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-soft text-accent">
                          <CategoryGlyph name={item.slug} size={20} strokeWidth={3.4} />
                        </span>
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate text-sm font-medium">{item.name}</span>
                          <span className="font-mono text-[11px] text-mute">{item.count} бараа</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3">
            <h3 className="font-mono text-xs text-mute">Брэнд</h3>
            <div className="flex flex-wrap gap-1.5">
              {data.brands.map((brand) => (
                <Link
                  key={brand}
                  href={`/catalog?brand=${encodeURIComponent(brand)}`}
                  onClick={onNavigate}
                  className="glass-inset rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-150 hover:text-accent"
                >
                  {brand}
                </Link>
              ))}
            </div>
          </div>
          <Link
            href="/build"
            onClick={onNavigate}
            className="group mt-auto flex flex-col gap-1 rounded-[22px] bg-btn p-4 text-btn-ink"
          >
            <span className="font-mono text-[11px] opacity-70">&gt; pc_builder</span>
            <span className="flex items-center justify-between text-[15px] font-semibold">
              Өөрийн PC-гээ угсар
              <ArrowRightIcon
                size={17}
                className="transition-transform duration-200 ease-out group-hover:translate-x-[3px]"
              />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
