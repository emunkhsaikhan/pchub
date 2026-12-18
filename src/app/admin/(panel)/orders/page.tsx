import { Suspense } from "react";
import type { Metadata } from "next";
import { OrdersView } from "@/components/admin/orders-view";

export const metadata: Metadata = { title: "Захиалга" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <OrdersView />
    </Suspense>
  );
}
