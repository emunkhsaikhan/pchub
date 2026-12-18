"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDownIcon, PhoneIcon, StoreIcon, TruckIcon } from "@/components/icons";
import { shortDate, spacedPhone, timeAgo } from "@/lib/admin/format";
import {
  ORDER_STATUSES,
  nextStep,
  setOrderStatus,
  statusLabel,
  useAdminOrders,
  type AdminOrder,
  type OrderStatus,
} from "@/lib/admin/orders";
import { useOpenedAt } from "@/lib/admin/session";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { OrderChip, linesSummary, paymentLabel } from "./order-bits";
import { showToast } from "./toast";
import { Empty, PageHeader, Panel, Segments, primaryButton, quietButton } from "./ui";

type Filter = OrderStatus | "all";

/**
 * Orders, newest first. The button on each row takes the order one step
 * further (confirm → hand to delivery → delivered); the rest is a tap away.
 */
export function OrdersView() {
  const params = useSearchParams();
  const orders = useAdminOrders();
  const now = useOpenedAt();
  const [open, setOpen] = useState<string | null>(null);

  const wanted = params.get("status");
  const filter: Filter = ORDER_STATUSES.includes(wanted as OrderStatus) ? (wanted as OrderStatus) : "all";
  const rows = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  function setFilter(value: Filter) {
    const url = new URL(window.location.href);
    if (value === "all") url.searchParams.delete("status");
    else url.searchParams.set("status", value);
    window.history.replaceState(null, "", url);
  }

  return (
    <>
      <PageHeader title="Захиалга" note={now ? `${orders.length} захиалга` : " "} />

      <Segments
        label="Төлөвөөр шүүх"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all" as Filter, label: "Бүгд", count: now ? orders.length : undefined },
          ...ORDER_STATUSES.map((status) => ({
            value: status as Filter,
            label: statusLabel(status),
            count: now ? orders.filter((o) => o.status === status).length : undefined,
          })),
        ]}
      />

      <Panel className="overflow-hidden">
        {!now ? (
          <div aria-hidden="true" className="h-96" />
        ) : rows.length === 0 ? (
          <Empty
            title="Захиалга алга"
            text={
              filter === "all"
                ? "Дэлгүүрээс захиалга ирэхээр энд гарна."
                : `«${statusLabel(filter)}» төлөвтэй захиалга одоогоор алга.`
            }
          >
            {filter !== "all" && (
              <button type="button" className={quietButton} onClick={() => setFilter("all")}>
                Бүх захиалгыг үзэх
              </button>
            )}
          </Empty>
        ) : (
          <ul>
            {rows.map((order) => (
              <OrderRow
                key={order.id}
                order={order}
                now={now}
                open={open === order.id}
                onToggle={() => setOpen(open === order.id ? null : order.id)}
              />
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

function advance(order: AdminOrder, status: OrderStatus) {
  const before = order.status;
  setOrderStatus(order.id, status);
  showToast(`${order.id}: ${statusLabel(status, order.shipping.method).toLowerCase()}`, () =>
    setOrderStatus(order.id, before),
  );
}

function OrderRow({
  order,
  now,
  open,
  onToggle,
}: {
  order: AdminOrder;
  now: number;
  open: boolean;
  onToggle: () => void;
}) {
  const step = nextStep(order);
  const pickup = order.shipping.method === "pickup";
  const detailsId = `order-${order.id}`;

  return (
    <li className="border-b border-ink/8 last:border-0">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2.5 p-3 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_7.5rem_9.75rem_13.25rem] xl:px-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="flex items-center gap-2 text-sm font-medium">
            <span className="truncate">{order.customer.name}</span>
            {order.sample && (
              <span className="rounded-full bg-soft px-1.5 py-px text-[10px] font-medium text-mute">жишээ</span>
            )}
          </span>
          <span className="truncate text-xs text-mute">
            <span className="font-mono">{order.id}</span> · {timeAgo(order.at, now)}
          </span>
        </div>

        <div className="flex min-w-0 flex-col gap-0.5 max-xl:order-3 max-xl:col-span-2">
          <span className="truncate text-sm">{linesSummary(order)}</span>
          <span className="flex items-center gap-1.5 truncate text-xs text-mute">
            {pickup ? <StoreIcon size={13} /> : <TruckIcon size={13} />}
            {pickup ? "Очиж авна" : order.shipping.district} · {paymentLabel[order.payment]}
          </span>
        </div>

        <span className="text-sm font-semibold tabular-nums max-xl:justify-self-end xl:text-right">
          {formatPrice(order.total)}
        </span>

        <div className="max-xl:order-4">
          <OrderChip order={order} />
        </div>

        <div className="flex items-center justify-end gap-1 max-xl:order-5">
          {step && (
            <button
              type="button"
              onClick={() => advance(order, step.status)}
              className={cn(primaryButton, "h-10 px-4 text-[13px]")}
            >
              {step.action}
            </button>
          )}
          <button
            type="button"
            aria-expanded={open}
            aria-controls={detailsId}
            aria-label={`${order.id}: дэлгэрэнгүй`}
            onClick={onToggle}
            className="press grid size-10 shrink-0 place-items-center rounded-full text-mute transition-colors duration-150 ease-out hover:bg-soft hover:text-ink"
          >
            <ChevronDownIcon
              size={18}
              className={cn(
                "transition-transform duration-200 ease-out motion-reduce:transition-none",
                open && "rotate-180",
              )}
            />
          </button>
        </div>
      </div>

      {open && (
        <div
          id={detailsId}
          className="grid gap-5 border-t border-ink/8 bg-ink/[0.025] p-4 text-sm md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:px-5"
        >
          <div className="flex flex-col gap-3">
            <ul className="flex flex-col gap-2">
              {order.lines.map((line) => (
                <li key={line.slug} className="flex items-baseline justify-between gap-4">
                  <span className="min-w-0">
                    {line.name}
                    {line.qty > 1 && <span className="text-mute"> × {line.qty}</span>}
                  </span>
                  <span className="shrink-0 tabular-nums">{formatPrice(line.price * line.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="flex flex-col gap-1.5 border-t border-ink/8 pt-3 text-mute">
              <div className="flex justify-between gap-4">
                <dt>Хүргэлт</dt>
                <dd className="tabular-nums">{order.delivery ? formatPrice(order.delivery) : "Үнэгүй"}</dd>
              </div>
              <div className="flex justify-between gap-4 font-semibold text-ink">
                <dt>Нийт · {paymentLabel[order.payment]}</dt>
                <dd className="tabular-nums">{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-col gap-3">
            <dl className="flex flex-col gap-2.5">
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs text-mute">Захиалагч</dt>
                <dd className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  {order.customer.name}
                  <a
                    href={`tel:${order.customer.phone}`}
                    className="flex items-center gap-1.5 font-medium tabular-nums underline-offset-2 hover:underline"
                  >
                    <PhoneIcon size={13} />
                    {spacedPhone(order.customer.phone)}
                  </a>
                </dd>
                {order.customer.email && <dd className="text-mute">{order.customer.email}</dd>}
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs text-mute">{pickup ? "Очиж авна" : "Хүргэх хаяг"}</dt>
                <dd>{pickup ? "Дэлгүүрээс" : `${order.shipping.district}, ${order.shipping.address}`}</dd>
              </div>
              {order.note && (
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs text-mute">Тайлбар</dt>
                  <dd>{order.note}</dd>
                </div>
              )}
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs text-mute">Захиалсан</dt>
                <dd className="tabular-nums">{shortDate(order.at)}</dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-2 pt-1">
              {order.status !== "cancelled" && order.status !== "done" && (
                <button type="button" className={quietButton} onClick={() => advance(order, "cancelled")}>
                  Захиалга цуцлах
                </button>
              )}
              {(order.status === "cancelled" || order.status === "done") && (
                <button type="button" className={quietButton} onClick={() => advance(order, "new")}>
                  Дахин нээх
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </li>
  );
}
