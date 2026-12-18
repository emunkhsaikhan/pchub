import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/catalog/catalog-page";
import { CompareView } from "@/components/lists/compare-view";
import { categories, products } from "@/data/catalog";

export const metadata: Metadata = { title: "Харьцуулах", robots: { index: false } };

export default function Page() {
  return (
    <div className="shell flex flex-col gap-6 pt-6 md:gap-8 md:pt-8">
      <div className="flex flex-col gap-2">
        <Breadcrumbs items={[{ label: "Нүүр", href: "/" }, { label: "Харьцуулах" }]} />
        <h1 className="font-display text-[30px] leading-tight font-bold tracking-[-0.02em] md:text-[38px]">
          Харьцуулах
        </h1>
      </div>
      <CompareView
        products={products}
        categories={categories.map(({ slug, name }) => ({ slug, name }))}
      />
    </div>
  );
}
