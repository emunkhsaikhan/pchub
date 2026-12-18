import { Suspense } from "react";
import type { Metadata } from "next";
import { ProductsView } from "@/components/admin/products-view";

export const metadata: Metadata = { title: "Бараа" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ProductsView />
    </Suspense>
  );
}
