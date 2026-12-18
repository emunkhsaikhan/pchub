"use client";

import { cn } from "@/lib/cn";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRightIcon, CloseIcon, CompareIcon } from "@/components/icons";
import { COMPARE_LIMIT, compareStore } from "@/lib/stores";

/**
 * A small floating pill while products are picked for comparison: shows the
 * count and links to /compare. Hidden on the compare page itself.
 */
export function CompareTray() {
  const pathname = usePathname();
  const list = compareStore.use();
  // Not on the compare page itself, nor during checkout.
  if (list.length === 0 || pathname === "/compare" || pathname === "/checkout") return null;
  // Product pages have their own compare chip and, on phones, a sticky buy
  // bar in this spot; the tray shows there only on wide screens.
  const onProduct = pathname.startsWith("/product/");

  return (
    <div
      role="region"
      aria-label="Харьцуулах жагсаалт"
      // Above the docked nav on smaller screens.
      className={cn("glass fixed bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+4.75rem)] left-1/2 z-40 flex -translate-x-1/2 animate-[fade-in_200ms_ease-out] items-center gap-1 rounded-full p-1.5 pl-4 text-ink nav:bottom-6 nav:left-6 nav:translate-x-0", onProduct && "max-lg:hidden")}
    >
      <CompareIcon size={17} className="shrink-0 text-teal" />
      <span className="px-1.5 text-sm font-medium whitespace-nowrap">
        Харьцуулах · {list.length}/{COMPARE_LIMIT}
      </span>
      <Link
        href="/compare"
        className="press flex h-9 items-center gap-1.5 rounded-full bg-btn px-3.5 text-sm font-semibold text-btn-ink"
      >
        Харах
        <ArrowRightIcon size={15} />
      </Link>
      <button
        type="button"
        aria-label="Харьцуулах жагсаалтыг цэвэрлэх"
        onClick={() => compareStore.set([])}
        className="press grid size-9 place-items-center rounded-full text-mute hover:text-ink"
      >
        <CloseIcon size={16} strokeWidth={2.2} />
      </button>
    </div>
  );
}
