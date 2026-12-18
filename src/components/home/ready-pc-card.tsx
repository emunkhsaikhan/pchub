import Link from "next/link";
import { CardAction, WishlistButton } from "@/components/product/product-actions";
import { Price, ProductBadges, ProductMedia, StockLabel } from "@/components/product/product-bits";
import type { Product } from "@/data/catalog";

/** Ready-built PC with its full parts list, as GodMode shows them. */
export function ReadyPcCard({ product }: { product: Product }) {
  return (
    <article className="glass lift relative flex flex-col gap-4 rounded-[28px] p-3 text-ink md:rounded-[36px] md:p-4">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-glass md:rounded-[26px]">
        <ProductMedia
          image={product.image}
          glyph="pc"
          sizes="(min-width: 64rem) 400px, 100vw"
          className="lift-media"
        />
        <ProductBadges product={product} className="absolute top-3 left-3" />
        <WishlistButton slug={product.slug} className="absolute top-2.5 right-2.5 z-10" />
      </div>
      <div className="flex flex-1 flex-col gap-3 px-1.5 pb-1">
        <h3 className="text-[15px] leading-snug font-semibold md:text-base">
          <Link
            href={`/product/${product.slug}`}
            className="outline-none after:absolute after:inset-0 focus-visible:after:rounded-[inherit] focus-visible:after:outline-2 focus-visible:after:outline-[var(--focus)]"
          >
            {product.name}
          </Link>
        </h3>
        <dl className="grid grid-cols-[3.75rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 font-mono text-[12px]">
          {product.parts?.slice(0, 6).map(([slot, name]) => (
            <div key={slot} className="contents">
              <dt className="text-mute">{slot}</dt>
              <dd className="truncate">{name}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-auto flex items-end justify-between gap-2 border-t border-ink/8 pt-3">
          <div className="flex flex-col gap-1">
            <Price price={product.price} oldPrice={product.oldPrice} />
            <StockLabel product={product} />
          </div>
          <div className="relative z-10">
            <CardAction product={product} />
          </div>
        </div>
      </div>
    </article>
  );
}
