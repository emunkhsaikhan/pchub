"use client";

import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BellIcon,
  BoxIcon,
  ExternalIcon,
  ImageIcon,
  LogoutIcon,
  MenuIcon,
  OverviewIcon,
  PlusIcon,
  ReceiptIcon,
} from "@/components/icons";
import { ThemeSwitch } from "@/components/site/theme-controls";
import { Sheet } from "@/components/ui/sheet";
import { resetTold, useStockRequests } from "@/lib/admin/alerts";
import { resetBanners } from "@/lib/admin/banners";
import { resetOrderStatuses, useAdminOrders } from "@/lib/admin/orders";
import { resetProducts } from "@/lib/admin/products";
import { sessionStore } from "@/lib/admin/session";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/lib/stores";
import { showToast, Toaster } from "./toast";
import { primaryButton } from "./ui";

type IconType = ComponentType<{ size?: number; className?: string }>;
type NavItem = { href: string; label: string; icon: IconType; count?: "orders" | "waiting" };

const nav: NavItem[] = [
  { href: "/admin", label: "Тойм", icon: OverviewIcon },
  { href: "/admin/products", label: "Бараа", icon: BoxIcon },
  { href: "/admin/orders", label: "Захиалга", icon: ReceiptIcon, count: "orders" },
  { href: "/admin/alerts", label: "Хүлээж буй", icon: BellIcon, count: "waiting" },
  { href: "/admin/banners", label: "Баннер", icon: ImageIcon },
];

const isActive = (pathname: string, href: string) =>
  href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

/** The numbers beside nav items: orders to confirm, people still to tell. */
function useCounts(): Record<"orders" | "waiting", number> {
  const orders = useAdminOrders();
  const requests = useStockRequests();
  return {
    orders: orders.filter((o) => o.status === "new").length,
    waiting: requests.filter((r) => !r.told).length,
  };
}

/**
 * Everything around an admin page: the sidebar on wide screens, a top row
 * and bottom tab bar on phones, and the sign-in check.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const session = sessionStore.use();
  const ready = useHydrated();

  useEffect(() => {
    if (ready && !session) router.replace("/admin/login");
  }, [ready, session, router]);

  const signedIn = ready && session !== null;

  return (
    <div className="mx-auto flex w-full max-w-[92rem] flex-1 gap-5 px-4 pt-4 pb-28 md:px-6 lg:py-6">
      {signedIn ? (
        <Sidebar name={session.name} />
      ) : (
        <div aria-hidden="true" className="glass h-[calc(100dvh-3rem)] w-60 shrink-0 rounded-[28px] max-lg:hidden" />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        {signedIn ? (
          <TopRow />
        ) : (
          // Stands in for the page until the saved sign-in has been read.
          <div aria-hidden="true" className="glass min-h-[70dvh] flex-1 rounded-[28px]" />
        )}
        {/* The page is always in the tree, so Next can check it; it stays
            hidden until the sign-in is known. */}
        <main className={signedIn ? "flex flex-col gap-5" : "hidden"}>{children}</main>
      </div>
      {signedIn && <TabBar name={session.name} />}
      <Toaster />
    </div>
  );
}

function Logo() {
  return (
    <Link href="/admin" aria-label="PCHUB админ — тойм" className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-full bg-btn font-mono text-xs font-medium text-btn-ink">
        PC
      </span>
      <span className="font-display text-[17px] font-bold tracking-[0.02em]">PCHUB</span>
      <span className="rounded-full bg-soft px-2 py-0.5 text-[11px] font-medium text-mute">Админ</span>
    </Link>
  );
}

function Badge({ n }: { n: number }) {
  if (n === 0) return null;
  return (
    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] leading-none font-semibold text-white tabular-nums dark:text-[#2b1408]">
      {n}
    </span>
  );
}

function Sidebar({ name }: { name: string }) {
  const pathname = usePathname();
  const counts = useCounts();

  return (
    <aside className="glass sticky top-6 flex h-[calc(100dvh-3rem)] w-60 shrink-0 flex-col gap-4 overflow-y-auto rounded-[28px] p-3 max-lg:hidden">
      <div className="px-2 pt-2">
        <Logo />
      </div>

      <Link href="/admin/products/new" className={cn(primaryButton, "w-full")}>
        <PlusIcon size={18} strokeWidth={2.2} />
        Бараа нэмэх
      </Link>

      <nav aria-label="Админ цэс" className="flex flex-col gap-0.5">
        {nav.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-11 items-center gap-3 rounded-full px-3.5 text-sm font-medium transition-colors duration-150 ease-out",
                active ? "bg-teal-soft text-ink" : "text-mute hover:bg-soft hover:text-ink",
              )}
            >
              <item.icon size={19} className={active ? "text-teal" : undefined} />
              <span className="flex-1">{item.label}</span>
              {item.count && <Badge n={counts[item.count]} />}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-3 border-t border-ink/8 px-2 pt-3">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex h-9 items-center gap-2 text-sm font-medium text-mute transition-colors duration-150 ease-out hover:text-ink"
        >
          Дэлгүүр үзэх
          <ExternalIcon size={14} />
          <span className="sr-only">(шинэ цонхонд нээгдэнэ)</span>
        </a>
        <div className="flex items-center justify-between text-sm text-mute">
          Харанхуй горим
          <ThemeSwitch />
        </div>
        <DemoReset />
        <Account name={name} />
      </div>
    </aside>
  );
}

function Account({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-full bg-soft text-sm font-semibold uppercase"
      >
        {name.trim().charAt(0) || "A"}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-medium">{name}</span>
      <button
        type="button"
        aria-label="Гарах"
        onClick={() => sessionStore.set(null)}
        className="press grid size-10 shrink-0 place-items-center rounded-full text-mute transition-colors duration-150 ease-out hover:bg-soft hover:text-ink"
      >
        <LogoutIcon size={18} />
      </button>
    </div>
  );
}

/** Says where the data lives for now, and puts the sample data back on request. */
function DemoReset() {
  const [asking, setAsking] = useState(false);
  return (
    <div className="flex flex-col gap-1.5 rounded-[18px] bg-soft p-3 text-xs leading-relaxed text-mute">
      <p>
        <b className="font-semibold text-ink">Демо горим.</b> Өөрчлөлт зөвхөн энэ хөтөч дээр хадгалагдана.
      </p>
      {asking ? (
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
          Бүх өөрчлөлт устана.
          <button
            type="button"
            className="font-semibold text-accent underline-offset-2 hover:underline"
            onClick={() => {
              resetProducts();
              resetOrderStatuses();
              resetTold();
              resetBanners();
              setAsking(false);
              showToast("Жишээ өгөгдөл анхны байдалдаа орлоо");
            }}
          >
            Тийм, буцаах
          </button>
          <button
            type="button"
            className="font-semibold text-ink underline-offset-2 hover:underline"
            onClick={() => setAsking(false)}
          >
            Болих
          </button>
        </p>
      ) : (
        <button
          type="button"
          className="self-start font-semibold text-ink underline-offset-2 hover:underline"
          onClick={() => setAsking(true)}
        >
          Анхны байдалд буцаах
        </button>
      )}
    </div>
  );
}

/** Phones and tablets: the logo and a way back to the shop. */
function TopRow() {
  return (
    <div className="flex items-center justify-between gap-3 lg:hidden">
      <div className="glass flex h-12 items-center rounded-full pr-4 pl-1.5">
        <Logo />
      </div>
      <a
        href="/"
        target="_blank"
        rel="noreferrer"
        className="glass press flex h-12 items-center gap-2 rounded-full px-4 text-sm font-medium"
      >
        Дэлгүүр
        <ExternalIcon size={14} className="text-mute" />
        <span className="sr-only">(шинэ цонхонд нээгдэнэ)</span>
      </a>
    </div>
  );
}

/** Phones and tablets: the main screens, with adding a product in the middle. */
function TabBar({ name }: { name: string }) {
  const pathname = usePathname();
  const counts = useCounts();
  const [menuOpen, setMenuOpen] = useState(false);
  const [first, second, third, ...rest] = nav;
  const restActive = rest.some((item) => isActive(pathname, item.href));

  // The product form brings its own bottom bar (publish, save draft, cancel).
  if (/^\/admin\/products\/(new|edit)/.test(pathname)) return null;

  const tab = (item: NavItem) => {
    const active = isActive(pathname, item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex flex-col items-center justify-center gap-1 text-xs font-medium -outline-offset-4 transition-colors duration-150 ease-out",
          active ? "text-ink" : "text-mute",
        )}
      >
        <span className="relative">
          <item.icon size={22} className={active ? "text-teal" : undefined} />
          {item.count && counts[item.count] > 0 && (
            <span className="absolute -top-1.5 -right-2.5">
              <Badge n={counts[item.count]} />
            </span>
          )}
        </span>
        {item.label}
      </Link>
    );
  };

  return (
    <>
      <nav
        aria-label="Админ цэс"
        className="glass fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-40 grid h-16 w-[min(26rem,calc(100vw-1.5rem))] -translate-x-1/2 grid-cols-5 rounded-full lg:hidden"
      >
        {tab(first)}
        {tab(second)}
        <Link
          href="/admin/products/new"
          aria-label="Бараа нэмэх"
          className="press grid size-12 place-items-center place-self-center rounded-full bg-btn text-btn-ink"
        >
          <PlusIcon size={22} strokeWidth={2.2} />
        </Link>
        {tab(third)}
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setMenuOpen(true)}
          className={cn(
            "flex flex-col items-center justify-center gap-1 text-xs font-medium -outline-offset-4",
            restActive ? "text-ink" : "text-mute",
          )}
        >
          <span className="relative">
            <MenuIcon size={22} className={restActive ? "text-teal" : undefined} />
            {counts.waiting > 0 && (
              <span className="absolute -top-1.5 -right-2.5">
                <Badge n={counts.waiting} />
              </span>
            )}
          </span>
          Цэс
        </button>
      </nav>

      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Цэс">
        <div className="flex flex-col gap-3 overflow-y-auto px-5 pb-6">
          <div className="flex flex-col">
            {rest.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex h-12 items-center gap-3 border-b border-ink/8 text-sm font-medium"
              >
                <item.icon size={19} className="text-mute" />
                <span className="flex-1">{item.label}</span>
                {item.count && <Badge n={counts[item.count]} />}
              </Link>
            ))}
            <div className="flex h-12 items-center justify-between text-sm font-medium">
              Харанхуй горим
              <ThemeSwitch />
            </div>
          </div>
          <DemoReset />
          <Account name={name} />
        </div>
      </Sheet>
    </>
  );
}
