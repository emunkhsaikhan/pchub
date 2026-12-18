"use client";

import { type ReactNode } from "react";
import Link from "next/link";
import { ProductGrid } from "@/components/catalog/catalog-view";
import { HeartIcon } from "@/components/icons";
import type { Product } from "@/data/catalog";
import { wishlistStore, useHydrated } from "@/lib/stores";

export function WishlistView({ products }: { products: Product[] }) {
  const slugs = wishlistStore.use();
  const ready = useHydrated();
  if (!ready) return <div className="glass h-80 rounded-[28px] md:rounded-[36px]" />;

  const saved = slugs
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p): p is Product => Boolean(p));

  if (saved.length === 0) {
    return (
      <EmptyState
        icon={<HeartIcon size={28} />}
        title="Хадгалсан бараа алга"
        text="Барааны зүрхэн дээр дарж хадгалаад, дараа нь эндээс хурдан олоорой. Хадгалсан бараа энэ төхөөрөмж дээр үлдэнэ."
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-mute">
        <b className="font-semibold text-ink">{saved.length}</b> бараа
      </p>
      <ProductGrid products={saved} wide />
    </div>
  );
}

export function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="glass flex flex-col items-center gap-4 rounded-[28px] px-6 py-16 text-center md:rounded-[36px]">
      <span className="grid size-16 place-items-center rounded-full bg-soft text-accent">{icon}</span>
      <h2 className="font-display text-xl font-bold">{title}</h2>
      <p className="max-w-sm text-sm leading-relaxed text-mute">{text}</p>
      <Link href="/catalog" className="press rounded-full bg-btn px-6 py-3 text-sm font-semibold text-btn-ink">
        Бараа үзэх
      </Link>
    </div>
  );
}
