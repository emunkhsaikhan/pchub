"use client";

import type { ComponentType } from "react";
import Link from "next/link";
import {
  BellIcon,
  BoxIcon,
  CheckIcon,
  ChevronRightIcon,
  EditIcon,
  ImageIcon,
  ReceiptIcon,
  TruckIcon,
} from "@/components/icons";
import { useStockRequests } from "@/lib/admin/alerts";
import { longDate, sameDay, timeAgo } from "@/lib/admin/format";
import { useAdminOrders } from "@/lib/admin/orders";
import { hasPhoto, useAdminProducts } from "@/lib/admin/products";
import { useOpenedAt } from "@/lib/admin/session";
import { LOW_STOCK } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { OrderChip } from "./order-bits";
import { PageHeader, Panel } from "./ui";

type Task = {
  n: number;
  text: string;
  href: string;
  icon: ComponentType<{ size?: number }>;
};

/**
 * The first screen: what needs doing today, most pressing first, and the
 * latest orders. Each line leads to the list where the work gets done.
 */
export function Overview() {
  const now = useOpenedAt();
  const orders = useAdminOrders();
  const products = useAdminProducts();
  const requests = useStockRequests();

  const tasks: Task[] = [
    {
      n: orders.filter((o) => o.status === "new").length,
      text: "шинэ захиалга баталгаажуулах",
      href: "/admin/orders?status=new",
      icon: ReceiptIcon,
    },
    {
      n: orders.filter((o) => o.status === "confirmed").length,
      text: "захиалга бэлдэж, хүргэлтэд гаргах",
      href: "/admin/orders?status=confirmed",
      icon: TruckIcon,
    },
    {
      n: requests.filter((r) => !r.told).length,
      text: "хүн бараа ирэхийг хүлээж байна",
      href: "/admin/alerts",
      icon: BellIcon,
    },
    {
      n: products.filter((p) => !hasPhoto(p)).length,
      text: "бараанд зураг алга",
      href: "/admin/products?show=nophoto",
      icon: ImageIcon,
    },
    {
      n: products.filter((p) => !p.published).length,
      text: "ноорог нийтлээгүй байна",
      href: "/admin/products?show=draft",
      icon: EditIcon,
    },
    {
      n: products.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK).length,
      text: "бараа цөөн үлдсэн",
      href: "/admin/products?show=low",
      icon: BoxIcon,
    },
  ].filter((task) => task.n > 0);

  const today = orders.filter((o) => sameDay(o.at, now) && o.status !== "cancelled");
  const todayTotal = today.reduce((sum, o) => sum + o.total, 0);
  const latest = orders.slice(0, 5);

  return (
    <>
      <PageHeader title="Тойм" note={now ? longDate(now) : " "} />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <Panel className="flex flex-col p-5 md:p-6">
          <h2 className="font-display text-[17px] font-bold">Хийх зүйлс</h2>
          {tasks.length > 0 ? (
            <ul className="mt-2 flex flex-col">
              {tasks.map((task) => (
                <li key={task.href} className="border-b border-ink/8 last:border-0">
                  <Link
                    href={task.href}
                    className="group flex items-center gap-3.5 py-3 text-sm -outline-offset-2"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-soft text-accent">
                      <task.icon size={19} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <b className="font-semibold tabular-nums">{task.n}</b> {task.text}
                    </span>
                    <ChevronRightIcon
                      size={17}
                      className="shrink-0 text-mute transition-transform duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 flex items-center gap-3 text-sm text-mute">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-teal-soft text-teal">
                <CheckIcon size={19} strokeWidth={2.4} />
              </span>
              Одоогоор хийх зүйл алга. Шинэ захиалга ирэхээр энд гарна.
            </p>
          )}
        </Panel>

        <Panel className="flex flex-col p-5 md:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="font-display text-[17px] font-bold">Сүүлийн захиалга</h2>
            <Link
              href="/admin/orders"
              className="text-sm font-medium text-mute underline-offset-2 hover:text-ink hover:underline"
            >
              Бүгдийг үзэх
            </Link>
          </div>
          <p className="mt-1 text-sm text-mute">
            {today.length > 0 ? (
              <>
                Өнөөдөр <b className="font-semibold text-ink tabular-nums">{today.length}</b> захиалга,
                нийт <b className="font-semibold text-ink tabular-nums">{formatPrice(todayTotal)}</b>
              </>
            ) : (
              "Өнөөдөр захиалга ирээгүй байна"
            )}
          </p>
          <ul className="mt-2 flex flex-col">
            {latest.map((order) => (
              <li
                key={order.id}
                className="flex items-center gap-3 border-b border-ink/8 py-3 text-sm last:border-0"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate font-medium">{order.customer.name}</span>
                  <span className="truncate text-xs text-mute">
                    <span className="font-mono">{order.id}</span> · {timeAgo(order.at, now)}
                  </span>
                </span>
                <span className="font-medium tabular-nums">{formatPrice(order.total)}</span>
                <OrderChip order={order} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
