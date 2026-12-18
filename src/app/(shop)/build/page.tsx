import { Suspense } from "react";
import type { Metadata } from "next";
import { BuilderView } from "@/components/builder/builder-view";
import { Breadcrumbs } from "@/components/catalog/catalog-page";
import { slots, type SlotId } from "@/lib/builder";
import { productsIn } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "PC угсрах",
  description:
    "Процессор, эх хавтан, санах ой, видео карт, тэжээл, кейсээ сонго. Тохирохгүй эд ангийг систем анхааруулна.",
};

export default function Page() {
  const parts = Object.fromEntries(slots.map((s) => [s.id, productsIn(s.category)])) as Record<
    SlotId,
    ReturnType<typeof productsIn>
  >;

  return (
    <div className="shell flex flex-col gap-6 pt-6 md:gap-8 md:pt-8">
      <div className="flex flex-col gap-2">
        <Breadcrumbs items={[{ label: "Нүүр", href: "/" }, { label: "PC угсрах" }]} />
        <span className="font-mono text-xs text-mute">&gt; pc_builder --start</span>
        <h1 className="font-display text-[30px] leading-tight font-bold tracking-[-0.02em] md:text-[38px]">
          Өөрийн PC-гээ угсар
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-mute md:text-[15px]">
          Эд анги бүрийг сонго. Сокет, санах ойн төрөл, кейсний хэмжээ, тэжээлийн хүчийг систем
          шалгаж, тохирохгүй бол анхааруулна.
        </p>
      </div>

      {/* A shared build arrives in the address, read in the browser. */}
      <Suspense
        fallback={
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-8">
            <div className="glass h-[42rem] rounded-[28px] md:rounded-[36px]" />
            <div className="glass h-[30rem] rounded-[28px] md:rounded-[36px]" />
          </div>
        }
      >
        <BuilderView parts={parts} />
      </Suspense>
    </div>
  );
}
