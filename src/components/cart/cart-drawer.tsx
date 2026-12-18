"use client";

import Link from "next/link";
import { CartIcon, ClockIcon, TrashIcon, TruckIcon } from "@/components/icons";
import { ProductMedia } from "@/components/product/product-bits";
import { QtyStepper } from "@/components/ui/qty-stepper";
import { Sheet } from "@/components/ui/sheet";
import { shopPolicy } from "@/data/site";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import {
  cartCount,
  cartStore,
  cartTotal,
  setCartOpen,
  setCartQty,
  useCartOpen,
  type CartLine,
} from "@/lib/stores";

/** The header's cart button: live count, opens the drawer. */
export function CartButton() {
  const count = cartCount(cartStore.use());
  return (
    <button
      type="button"
      onClick={() => setCartOpen(true)}
      aria-label={`Сагс, ${count} бараа`}
      aria-haspopup="dialog"
      className="press flex h-12 items-center gap-1.5 rounded-full bg-btn px-3.5 text-sm font-semibold text-btn-ink md:h-[60px] md:gap-2.5 md:px-[22px]"
    >
      <CartIcon size={19} />
      <span>
        <span className="max-md:hidden">Сагс · </span>
        {/* Keyed by the count, so the pop replays on every change. */}
        <span key={count} className={cn("inline-block tabular-nums", count > 0 && "count-pop")}>
          {count}
        </span>
      </span>
    </button>
  );
}

/** How far the cart is from free delivery, as a bar. */
export function FreeDeliveryMeter({ subtotal }: { subtotal: number }) {
  const goal = shopPolicy.freeDeliveryFrom;
  const left = Math.max(goal - subtotal, 0);
  const progress = Math.min(subtotal / goal, 1);
  return (
    <div className="flex flex-col gap-2">
      <p className="flex items-center gap-2 text-[13px]">
        <TruckIcon size={17} className={left ? "text-mute" : "text-teal"} />
        {left ? (
          <span>
            Үнэгүй хүргэлт хүртэл <b className="font-semibold">{formatPrice(left)}</b> дутуу
          </span>
        ) : (
          <span className="font-medium text-teal">Хүргэлт үнэгүй</span>
        )}
      </p>
      <div className="h-1.5 overflow-hidden rounded-full bg-ink/10">
        <div
          className="h-full origin-left rounded-full bg-teal transition-transform duration-500 ease-out"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </div>
  );
}

export function CartLineRow({ line, compact }: { line: CartLine; compact?: boolean }) {
  return (
    <li className="flex gap-3">
      <Link
        href={`/product/${line.slug}`}
        onClick={() => setCartOpen(false)}
        className="relative size-[72px] shrink-0 overflow-hidden rounded-2xl bg-glass"
      >
        <ProductMedia
          image={line.image}
          glyph={line.glyph}
          sizes="72px"
          className={line.image ? "scale-[1.14]" : undefined}
          glyphClassName="size-9 md:size-9"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Link
          href={`/product/${line.slug}`}
          onClick={() => setCartOpen(false)}
          className="line-clamp-2 text-sm leading-snug font-medium hover:text-accent"
        >
          {line.name}
        </Link>
        {line.preorder && (
          <span className="inline-flex items-center gap-1 text-xs text-mute">
            <ClockIcon size={12} strokeWidth={2.2} />
            Захиалгаар · {line.preorder}
          </span>
        )}
        <div className="mt-auto flex items-center justify-between gap-2">
          {compact ? (
            <span className="text-xs text-mute">× {line.qty}</span>
          ) : (
            <div className="flex items-center gap-1">
              <QtyStepper
                size="sm"
                value={line.qty}
                max={line.maxQty}
                allowZero
                label={`${line.name}: тоо ширхэг`}
                onChange={(qty) => setCartQty(line.slug, qty)}
              />
              <button
                type="button"
                aria-label={`${line.name} хасах`}
                onClick={() => setCartQty(line.slug, 0)}
                className="press grid size-9 place-items-center rounded-full text-mute hover:text-accent"
              >
                <TrashIcon size={16} />
              </button>
            </div>
          )}
          <span className="text-sm font-semibold tabular-nums">{formatPrice(line.price * line.qty)}</span>
        </div>
      </div>
    </li>
  );
}

/** Slide-in cart. Mounted once in the layout; opened from anywhere with setCartOpen. */
export function CartDrawer() {
  const open = useCartOpen();
  const lines = cartStore.use();
  const subtotal = cartTotal(lines);
  const count = cartCount(lines);

  return (
    <Sheet
      open={open}
      onClose={() => setCartOpen(false)}
      title={count ? `Сагс · ${count}` : "Сагс"}
      variant="side"
    >
      {lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 pb-16 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-soft text-mute">
            <CartIcon size={26} />
          </span>
          <p className="text-[15px] font-medium">Сагс хоосон байна</p>
          <Link
            href="/catalog"
            onClick={() => setCartOpen(false)}
            className="press rounded-full bg-btn px-5 py-3 text-sm font-semibold text-btn-ink"
          >
            Бараа үзэх
          </Link>
        </div>
      ) : (
        <>
          <div className="px-5 pb-4 md:px-6">
            <FreeDeliveryMeter subtotal={subtotal} />
          </div>
          <ul className="flex flex-1 flex-col gap-4 overflow-y-auto border-t border-ink/8 px-5 py-4 md:px-6">
            {lines.map((line) => (
              <CartLineRow key={line.slug} line={line} />
            ))}
          </ul>
          <div className="flex flex-col gap-3 border-t border-ink/8 px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:px-6">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-mute">Нийт</span>
              <span className="font-display text-xl font-bold tabular-nums">{formatPrice(subtotal)}</span>
            </div>
            <p className="text-xs text-mute">
              Storepay-ээр 4 хувааж: {formatPrice(Math.ceil(subtotal / 4))} × 4
            </p>
            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="press grid h-12 place-items-center rounded-full bg-btn text-[15px] font-semibold text-btn-ink"
            >
              Захиалга хийх
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(false)}
              className="h-10 text-sm font-medium text-mute hover:text-ink"
            >
              Худалдан авалт үргэлжлүүлэх
            </button>
          </div>
        </>
      )}
    </Sheet>
  );
}
