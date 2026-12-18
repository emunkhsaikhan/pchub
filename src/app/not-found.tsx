import type { Metadata } from "next";
import Link from "next/link";
import { ShopShell } from "@/components/site/shop-shell";

export const metadata: Metadata = {
  title: "Хуудас олдсонгүй",
};

// Unmatched addresses render outside the (shop) group, so the shop's header
// and footer are added here.
export default function NotFound() {
  return (
    <ShopShell>
      <div className="shell py-10 md:py-16">
        <div className="glass mx-auto flex max-w-[560px] flex-col items-start gap-3.5 rounded-[32px] p-8 md:rounded-[44px] md:p-11">
          <div className="font-mono text-xs text-mute">/404</div>
          <h1 className="font-display text-[30px] leading-[1.1] font-bold tracking-[-0.02em] md:text-[38px]">
            Хуудас олдсонгүй
          </h1>
          <p className="leading-[1.6] text-mute">
            Энэ хуудас хараахан бэлэн болоогүй, эсвэл хаяг буруу байна.
          </p>
          <Link
            href="/"
            className="press mt-1.5 inline-flex h-[54px] items-center rounded-full bg-btn px-[26px] font-semibold text-btn-ink"
          >
            Нүүр хуудас руу буцах
          </Link>
        </div>
      </div>
    </ShopShell>
  );
}
