import { Suspense } from "react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/catalog/catalog-page";
import { CheckoutView } from "@/components/checkout/checkout-view";

export const metadata: Metadata = {
  title: "Захиалга",
  robots: { index: false },
};

export default function Page() {
  return (
    <div className="shell flex flex-col gap-6 pt-6 md:gap-8 md:pt-8">
      <div className="flex flex-col gap-2">
        <Breadcrumbs items={[{ label: "Нүүр", href: "/" }, { label: "Захиалга" }]} />
        <h1 className="font-display text-[30px] leading-tight font-bold tracking-[-0.02em] md:text-[38px]">
          Захиалга
        </h1>
      </div>
      <Suspense fallback={<div className="glass h-[36rem] rounded-[28px] md:rounded-[36px]" />}>
        <CheckoutView />
      </Suspense>
    </div>
  );
}
