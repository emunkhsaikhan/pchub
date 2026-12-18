"use client";

import Link from "next/link";
import { PathIcon } from "@/components/icons";
import { navItems } from "@/data/site";
import { cn } from "@/lib/cn";
import { wishlistStore } from "@/lib/stores";

/**
 * The main nav pill. A teal "bump" slides under the active item.
 * Docks to the bottom of the screen below the `nav` breakpoint.
 * Pass -1 when no item matches the current page.
 */
export function NavBar({
  activeIndex,
  onSelect,
  onMegaEnter,
  onMegaLeave,
  megaOpen,
}: {
  activeIndex: number;
  /** Called on click, before the route changes, so the bump can move at once. */
  onSelect?: (index: number) => void;
  /** Pointer entered / left the item that opens the category menu. */
  onMegaEnter?: () => void;
  onMegaLeave?: () => void;
  megaOpen?: boolean;
}) {
  const count = navItems.length;
  const saved = wishlistStore.use().length;
  const hasActive = activeIndex >= 0;

  return (
    <nav
      aria-label="Үндсэн цэс"
      className={cn(
        "glass relative grid h-16 overflow-hidden rounded-full",
        "max-nav:fixed max-nav:bottom-[max(0.75rem,env(safe-area-inset-bottom))] max-nav:left-1/2 max-nav:z-40",
        "max-nav:w-[min(26rem,calc(100vw-1.5rem))] max-nav:-translate-x-1/2",
        "nav:h-[68px] nav:w-[416px] nav:min-w-0 nav:shrink",
      )}
      style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
    >
      {/* Moving on screen: strong ease-in-out. Transitions retarget mid-way,
          so a quick second click redirects the bump instead of restarting it. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-full transition-[translate,opacity] duration-[340ms] ease-in-out motion-reduce:transition-opacity"
        style={{
          width: `${100 / count}%`,
          translate: `${Math.max(activeIndex, 0) * 100}% 0`,
          opacity: hasActive ? 1 : 0,
        }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 104 68"
          preserveAspectRatio="none"
          className="block"
        >
          <defs>
            <linearGradient id="nav-bump-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--teal)" stopOpacity="0.32" />
              <stop offset="1" stopColor="var(--teal)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M-6 68 C 18 68, 24 12, 52 12 C 80 12, 86 68, 110 68 Z"
            fill="url(#nav-bump-fill)"
          />
          <path
            d="M-6 68 C 18 68, 24 12, 52 12 C 80 12, 86 68, 110 68"
            fill="none"
            stroke="var(--teal)"
            strokeWidth="2.2"
          />
        </svg>
      </div>

      {navItems.map((item, i) => {
        const active = i === activeIndex;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            aria-expanded={item.megaMenu && onMegaEnter ? Boolean(megaOpen) : undefined}
            onPointerEnter={item.megaMenu ? onMegaEnter : undefined}
            onPointerLeave={item.megaMenu ? onMegaLeave : undefined}
            onClick={(event) => {
              // A plain click only: a new-tab click leaves this page as it is.
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
              onSelect?.(i);
            }}
            className={cn(
              "group relative flex flex-col items-center justify-center gap-1 text-xs font-medium -outline-offset-4",
              "transition-colors duration-200 ease-out",
              active ? "text-ink" : "text-mute hover:text-ink",
            )}
          >
            {/* Pressing in: the whole item, so label and icon move together. */}
            <span className="flex flex-col items-center gap-1 transition-transform duration-150 ease-out group-active:scale-[0.94]">
              <span className="relative grid h-6 place-items-center">
                <span
                  className={cn(
                    "transition-transform duration-250 ease-out motion-reduce:transition-none",
                    active ? "-translate-y-[3px] scale-[1.08]" : "group-hover:-translate-y-px",
                  )}
                >
                  <PathIcon d={item.icon} size={22} />
                </span>
                {item.countsWishlist && saved > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 grid h-4 min-w-4 place-items-center rounded-full bg-alert px-1 text-[10px] leading-none font-semibold text-white tabular-nums">
                    {saved}
                  </span>
                )}
              </span>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
