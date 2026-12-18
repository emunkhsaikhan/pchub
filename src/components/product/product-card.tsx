import Link from "next/link";
import type { Product } from "@/data/catalog";
import { cn } from "@/lib/cn";
import { getCategory } from "@/lib/catalog";
import { CardAction, CompareButton, WishlistButton } from "./product-actions";
import { Price, ProductBadges, ProductMedia, StockLabel } from "./product-bits";

/**
 * Product card for grids: photo with badges and a save button, brand and
 * category, name, one line of key specs, price, stock, and quick actions.
 * The name's link covers the whole card; the buttons sit above it.
 */
export function ProductCard({
  product,
  priority,
  className,
}: {
  product: Product;
  priority?: boolean;
  className?: string;
}) {
  const category = getCategory(product.category);
  const soldOut = product.stock === 0 && !product.preorder;

  return (
    <article
      className={cn(
        "glass lift relative flex flex-col gap-3 rounded-[26px] p-2.5 text-ink md:gap-3.5 md:rounded-[34px] md:p-3.5",
        className,
      )}
    >
      <div className="relative aspect-square overflow-hidden rounded-[18px] bg-glass md:rounded-[26px]">
        <ProductMedia
          image={product.image}
          glyph={product.category}
          sizes="(min-width: 64rem) 300px, 50vw"
          priority={priority}
          // scale: the product fills more of the box, as in the design.
          className={cn("lift-media", product.image && "scale-[1.14]", soldOut && "opacity-60")}
        />
        <ProductBadges product={product} className="absolute top-2.5 left-2.5 md:top-3 md:left-3" />
        <WishlistButton slug={product.slug} className="absolute top-2 right-2 z-10 md:top-2.5 md:right-2.5" />
      </div>

      <div className="flex flex-1 flex-col gap-1.5 px-1.5 pb-1">
        <span className="font-mono text-[11px] tracking-wide text-mute uppercase">
          {product.brand} · {category?.name}
        </span>
        <h3 className="text-sm leading-[1.35] font-semibold md:text-[15px]">
          <Link
            href={`/product/${product.slug}`}
            className="line-clamp-2 outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[var(--focus)]"
          >
            {product.name}
          </Link>
        </h3>
        <p className="line-clamp-1 text-xs text-mute">{product.summary}</p>

        <div className="mt-auto flex flex-col gap-1 pt-2">
          <Price price={product.price} oldPrice={product.oldPrice} />
          <div className="flex items-center justify-between gap-2">
            <StockLabel product={product} className="min-w-0" />
            <div className="relative z-10 flex shrink-0 gap-1.5">
              <CompareButton slug={product.slug} className="max-sm:hidden" />
              <CardAction product={product} />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
