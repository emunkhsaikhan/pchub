import Image from "next/image";
import { ClockIcon, CategoryGlyph } from "@/components/icons";
import type { GlyphName, Product } from "@/data/catalog";
import { cn } from "@/lib/cn";
import { discountPercent, stockState } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

/** A product photo filling its box, or the category drawing when there is no photo. */
export function ProductMedia({
  image,
  glyph,
  sizes,
  priority,
  className,
  glyphClassName,
}: {
  image?: string;
  glyph: GlyphName | string;
  sizes: string;
  priority?: boolean;
  className?: string;
  glyphClassName?: string;
}) {
  if (image) {
    return (
      <Image
        src={image}
        alt=""
        fill
        sizes={sizes}
        preload={priority}
        loading={priority ? "eager" : undefined}
        className={cn("object-cover", className)}
      />
    );
  }
  return (
    <span className={cn("grid size-full place-items-center text-teal", className)}>
      <CategoryGlyph
        name={glyph as GlyphName}
        strokeWidth={1.8}
        className={cn("size-16 opacity-80 md:size-20", glyphClassName)}
      />
    </span>
  );
}

/** Шинэ / Hot / −12% tags, stacked on a product photo. Always light: they sit on light photos. */
export function ProductBadges({ product, className }: { product: Product; className?: string }) {
  const discount = discountPercent(product);
  const tags = product.tags ?? [];
  if (!discount && tags.length === 0) return null;
  return (
    <span className={cn("flex flex-wrap gap-1.5", className)}>
      {discount && (
        <span className="rounded-full bg-[#b5532c] px-2 py-1 text-[11px] leading-none font-semibold text-white">
          −{discount}%
        </span>
      )}
      {tags.includes("hot") && (
        <span className="rounded-full bg-[#e06a4e] px-2 py-1 text-[11px] leading-none font-semibold text-white">
          Hot
        </span>
      )}
      {tags.includes("new") && (
        <span className="rounded-full bg-[#2f7f78] px-2 py-1 text-[11px] leading-none font-semibold text-white">
          Шинэ
        </span>
      )}
    </span>
  );
}

export function Price({
  price,
  oldPrice,
  size = "md",
  className,
}: {
  price: number;
  oldPrice?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <span className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      <span
        className={cn(
          "font-semibold tabular-nums",
          size === "sm" && "text-[15px]",
          size === "md" && "text-base md:text-lg",
          size === "lg" && "font-display text-[28px] font-bold tracking-[-0.02em] md:text-[34px]",
        )}
      >
        {formatPrice(price)}
      </span>
      {oldPrice && oldPrice > price && (
        <span
          className={cn(
            "text-mute tabular-nums line-through decoration-1",
            size === "lg" ? "text-base" : "text-xs md:text-[13px]",
          )}
        >
          {formatPrice(oldPrice)}
        </span>
      )}
    </span>
  );
}

/** "Үлдэгдэл: 6ш", "Цөөн үлдсэн", "Захиалгаар" or "Дууссан", with a coloured dot. */
export function StockLabel({
  product,
  className,
}: {
  product: Pick<Product, "stock" | "preorder">;
  className?: string;
}) {
  const state = stockState(product);
  const text = {
    in: `Үлдэгдэл: ${product.stock}ш`,
    low: `${product.stock}ш үлдсэн`,
    preorder: `Захиалгаар · ${product.preorder}`,
    out: "Дууссан",
  }[state];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs",
        state === "in" && "text-mute",
        state === "low" && "text-accent",
        (state === "preorder" || state === "out") && "text-mute",
        className,
      )}
    >
      {state === "preorder" ? (
        <ClockIcon size={13} strokeWidth={2.2} className="shrink-0" />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            state === "in" && "bg-teal",
            state === "low" && "bg-accent",
            state === "out" && "bg-mute/50",
          )}
        />
      )}
      {text}
    </span>
  );
}
