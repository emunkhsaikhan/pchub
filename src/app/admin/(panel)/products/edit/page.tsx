import { Suspense } from "react";
import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/product-form";

export const metadata: Metadata = { title: "Бараа засах" };

// The product comes from `?id=`: products live in the browser for now, so
// there is no list of addresses to build pages for ahead of time.
export default function Page() {
  return (
    <Suspense fallback={null}>
      <ProductForm mode="edit" />
    </Suspense>
  );
}
