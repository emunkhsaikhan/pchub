"use client";

import { useMemo } from "react";
import { products as catalog } from "@/data/catalog";
import { shopPolicy } from "@/data/site";
import { createStore, orderStore, type CartLine, type Order } from "@/lib/stores";
import { useOpenedAt } from "./session";

/*
 * Orders as the shop sees them: the orders placed in this browser, a few
 * sample ones so the screens are not empty, and each order's status. The
 * buyer's "track my order" page reads the same status. All of it moves to
 * the shop API with the backend.
 */

export type OrderStatus = "new" | "confirmed" | "shipping" | "done" | "cancelled";

export const ORDER_STATUSES: OrderStatus[] = ["new", "confirmed", "shipping", "done", "cancelled"];

export type AdminOrder = Order & {
  status: OrderStatus;
  /** When it reached this status. */
  statusAt: string;
  /** Made-up data for the demo. */
  sample?: boolean;
};

type Progress = Record<string, { status: OrderStatus; at: string }>;
const NO_PROGRESS: Progress = {};

const progressStore = createStore<Progress>(
  "pchub-order-status",
  NO_PROGRESS,
  (v): v is Progress => typeof v === "object" && v !== null && !Array.isArray(v),
);

type Method = Order["shipping"]["method"];

export function statusLabel(status: OrderStatus, method: Method = "delivery"): string {
  switch (status) {
    case "new":
      return "Шинэ";
    case "confirmed":
      return "Баталгаажсан";
    case "shipping":
      return method === "pickup" ? "Авахад бэлэн" : "Хүргэлтэд гарсан";
    case "done":
      return method === "pickup" ? "Авсан" : "Хүргэгдсэн";
    case "cancelled":
      return "Цуцлагдсан";
  }
}

/** The step an order takes next, and what the button that takes it says. */
export function nextStep(
  order: Pick<AdminOrder, "status" | "shipping">,
): { status: OrderStatus; action: string } | null {
  const pickup = order.shipping.method === "pickup";
  switch (order.status) {
    case "new":
      return { status: "confirmed", action: "Баталгаажуулах" };
    case "confirmed":
      return { status: "shipping", action: pickup ? "Бэлэн болсон" : "Хүргэлтэд гаргах" };
    case "shipping":
      return { status: "done", action: pickup ? "Авсан" : "Хүргэсэн" };
    default:
      return null;
  }
}

export function setOrderStatus(id: string, status: OrderStatus) {
  progressStore.update((all) => ({ ...all, [id]: { status, at: new Date().toISOString() } }));
}

export function resetOrderStatuses() {
  progressStore.set(NO_PROGRESS);
}

// ── Sample orders ─────────────────────────────────────────────────────

function line(slug: string, qty = 1): CartLine | null {
  const p = catalog.find((item) => item.slug === slug);
  if (!p) return null;
  return {
    slug: p.slug,
    name: p.name,
    price: p.price,
    image: p.image,
    glyph: p.category,
    qty,
    maxQty: Math.max(p.stock, qty),
  };
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

type Sample = {
  id: string;
  ago: number;
  status: OrderStatus;
  items: [slug: string, qty?: number][];
  payment: Order["payment"];
  customer: Order["customer"];
  shipping: Order["shipping"];
  note?: string;
};

// Made-up buyers and numbers.
const samples: Sample[] = [
  {
    id: "PHD7K2Q1",
    ago: 18 * MINUTE,
    status: "new",
    items: [["logitech-g-pro-x-superlight-2"]],
    payment: "qpay",
    customer: { name: "Тэмүүлэн", phone: "99112233" },
    shipping: { method: "delivery", district: "Баянзүрх", address: "13-р хороо, 45-р байр, 2-р орц, 31 тоот" },
    note: "17 цагаас хойш хүргэнэ үү.",
  },
  {
    id: "PHD7J9M4",
    ago: 2 * HOUR,
    status: "new",
    items: [["pchub-starter-r5-7600-rtx-5060"]],
    payment: "storepay",
    customer: { name: "Номин", phone: "88001122" },
    shipping: { method: "pickup" },
  },
  {
    id: "PHD7H3X8",
    ago: 5 * HOUR,
    status: "confirmed",
    items: [["mchose-ace-75-v2-black"], ["mchose-v9-turbo-berry-red"]],
    payment: "transfer",
    customer: { name: "Ганзориг", phone: "95556677", email: "ganzorig@example.mn" },
    shipping: { method: "delivery", district: "Хан-Уул", address: "11-р хороо, Зайсан, 7-р байр, 12 тоот" },
  },
  {
    id: "PHD6W5T2",
    ago: 26 * HOUR,
    status: "shipping",
    items: [["asus-tuf-vg27aq3a"]],
    payment: "qpay",
    customer: { name: "Анужин", phone: "99887766" },
    shipping: { method: "delivery", district: "Сүхбаатар", address: "8-р хороо, 22-р байр, 5 тоот" },
  },
  {
    id: "PHD6R1B6",
    ago: 50 * HOUR,
    status: "done",
    items: [["atk-a9-air-shadow-white"], ["atk-n9-ultra-orange"]],
    payment: "qpay",
    customer: { name: "Билгүүн", phone: "80112244" },
    shipping: { method: "pickup" },
  },
  {
    id: "PHD6N8C3",
    ago: 74 * HOUR,
    status: "cancelled",
    items: [["mchose-ace-75-v2-black", 2]],
    payment: "transfer",
    customer: { name: "Сарнай", phone: "91003344" },
    shipping: { method: "delivery", district: "Баянгол", address: "4-р хороо, 30-р байр, 64 тоот" },
  },
];

function sampleOrders(now: number): AdminOrder[] {
  return samples.map((sample) => {
    const lines = sample.items
      .map(([slug, qty]) => line(slug, qty))
      .filter((l): l is CartLine => l !== null);
    const subtotal = lines.reduce((sum, l) => sum + l.qty * l.price, 0);
    const delivery =
      sample.shipping.method === "pickup" || subtotal >= shopPolicy.freeDeliveryFrom
        ? 0
        : shopPolicy.deliveryFee;
    const at = new Date(now - sample.ago).toISOString();
    return {
      id: sample.id,
      at,
      lines,
      subtotal,
      delivery,
      total: subtotal + delivery,
      payment: sample.payment,
      customer: sample.customer,
      shipping: sample.shipping,
      ...(sample.note ? { note: sample.note } : {}),
      status: sample.status,
      statusAt: at,
      sample: true,
    };
  });
}

/** Every order, newest first. Empty until the page has loaded in the browser. */
export function useAdminOrders(): AdminOrder[] {
  const placed = orderStore.use();
  const progress = progressStore.use();
  const now = useOpenedAt();
  return useMemo(() => {
    if (!now) return [];
    const real: AdminOrder[] = placed.map((order) => ({ ...order, status: "new", statusAt: order.at }));
    return [...real, ...sampleOrders(now)]
      .map((order) => {
        const changed = progress[order.id];
        return changed ? { ...order, status: changed.status, statusAt: changed.at } : order;
      })
      .sort((a, b) => b.at.localeCompare(a.at));
  }, [placed, progress, now]);
}

export const PHONE = /^[5-9]\d{7}$/;
