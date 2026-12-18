"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { navItems } from "@/data/site";
import { MegaMenu, type MegaMenuData } from "./mega-menu";
import { NavBar } from "./nav-bar";

function indexForPath(pathname: string) {
  return navItems.findIndex((item) =>
    item.href === "/"
      ? pathname === "/"
      : pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
}

/** Hover opens the menu only with a mouse, and only where the nav sits in the header. */
function canHoverMenu() {
  return window.matchMedia("(hover: hover) and (pointer: fine) and (width >= 75rem)").matches;
}

/** Hover intent: a short wait before opening, a longer one before closing. */
const OPEN_DELAY = 90;
const CLOSE_DELAY = 180;

/**
 * The nav pill with the item for the current page marked active, plus the
 * category menu that opens while "Ангилал" is hovered. A click marks its item
 * at once; the route catches up when the next page arrives.
 */
export function HeaderNav({ menu }: { menu: MegaMenuData }) {
  const pathname = usePathname();
  // The clicked item, valid only while still on the page it was clicked from.
  const [pending, setPending] = useState<{ index: number; from: string } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const activeIndex =
    pending && pending.from === pathname ? pending.index : indexForPath(pathname);

  function schedule(open: boolean) {
    clearTimeout(timer.current);
    if (open && !canHoverMenu()) return;
    timer.current = setTimeout(() => setMenuOpen(open), open ? OPEN_DELAY : CLOSE_DELAY);
  }

  function closeNow() {
    clearTimeout(timer.current);
    setMenuOpen(false);
  }

  // Escape closes the menu.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && closeNow();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <>
      <NavBar
        activeIndex={activeIndex}
        megaOpen={menuOpen}
        onSelect={(index) => {
          closeNow();
          setPending({ index, from: pathname });
        }}
        onMegaEnter={() => schedule(true)}
        onMegaLeave={() => schedule(false)}
      />
      <MegaMenu
        data={menu}
        open={menuOpen}
        onPointerEnter={() => schedule(true)}
        onPointerLeave={() => schedule(false)}
        onNavigate={closeNow}
      />
    </>
  );
}
