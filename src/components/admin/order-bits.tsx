import { statusLabel, type AdminOrder, type OrderStatus } from "@/lib/admin/orders";
import { Chip } from "./ui";

const tones: Record<OrderStatus, "attention" | "good" | "quiet"> = {
  new: "attention",
  confirmed: "good",
  shipping: "good",
  done: "quiet",
  cancelled: "quiet",
};

/** An order's status as a pill: peach while it waits for the shop, teal while it is on its way. */
export function OrderChip({ order }: { order: Pick<AdminOrder, "status" | "shipping"> }) {
  return <Chip tone={tones[order.status]}>{statusLabel(order.status, order.shipping.method)}</Chip>;
}

/** "Logitech G PRO X Superlight 2 + 1 бараа" */
export function linesSummary(order: Pick<AdminOrder, "lines">): string {
  const [first, ...rest] = order.lines;
  if (!first) return "—";
  const name = first.qty > 1 ? `${first.name} × ${first.qty}` : first.name;
  return rest.length ? `${name} + ${rest.length} бараа` : name;
}

export const paymentLabel: Record<AdminOrder["payment"], string> = {
  qpay: "QPay",
  storepay: "Storepay",
  transfer: "Дансаар",
};
