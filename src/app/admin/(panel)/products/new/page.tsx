import { Suspense } from "react";
import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/product-form";

export const metadata: Metadata = { title: "Бараа нэмэх" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ProductForm mode="new" />
    </Suspense>
  );
}
