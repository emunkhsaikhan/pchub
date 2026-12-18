"use client";

import { useEffect, useRef, useState } from "react";
import { BellIcon, CartIcon, CheckIcon, CompareIcon, HeartIcon } from "@/components/icons";
import { Sheet } from "@/components/ui/sheet";
import type { Product } from "@/data/catalog";
import { cn } from "@/lib/cn";
import { canBuy, maxQty } from "@/lib/catalog";
import {
  COMPARE_LIMIT,
  addToCart,
  compareStore,
  notifyStore,
  setCartOpen,
  toggleIn,
  wishlistStore,
  type CartLine,
} from "@/lib/stores";

export function cartLineFor(product: Product): Omit<CartLine, "qty"> {
  return {
    slug: product.slug,
    name: product.name,
    price: product.price,
    image: product.image,
    glyph: product.category,
    maxQty: maxQty(product),
    preorder: product.stock === 0 ? product.preorder : undefined,
  };
}

/** True for a moment after `trigger()`: drives "added" feedback. */
function useFlash(ms = 1400) {
  const [on, setOn] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [
    on,
    () => {
      setOn(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setOn(false), ms);
    },
  ] as const;
}

/**
 * Adds to the cart. "icon": the round button on cards (shows a tick for a
 * moment). "full": the wide button on the product page (opens the cart).
 */
export function AddToCartButton({
  product,
  variant = "icon",
  qty = 1,
  className,
}: {
  product: Product;
  variant?: "icon" | "full";
  qty?: number;
  className?: string;
}) {
  const [added, flash] = useFlash();
  const preorder = product.stock === 0;

  function add() {
    addToCart(cartLineFor(product), qty);
    if (variant === "full") setCartOpen(true);
    else flash();
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={add}
        aria-label={added ? "Сагсанд нэмэгдлээ" : `${product.name} сагслах`}
        className={cn(
          "press relative grid size-10 shrink-0 place-items-center rounded-full bg-btn text-btn-ink",
          className,
        )}
      >
        {/* The two icons cross-fade, so the tick doesn't jump in. */}
        <CartIcon
          size={18}
          className={cn("transition-[opacity,scale] duration-200 ease-out", added && "scale-75 opacity-0")}
        />
        <CheckIcon
          size={18}
          strokeWidth={2.6}
          className={cn(
            "absolute transition-[opacity,scale] duration-200 ease-out",
            added ? "opacity-100" : "scale-75 opacity-0",
          )}
        />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={add}
      className={cn(
        "press flex h-12 items-center justify-center gap-2 rounded-full bg-btn px-6 text-[15px] font-semibold text-btn-ink",
        className,
      )}
    >
      <CartIcon size={19} />
      {preorder ? "Урьдчилан захиалах" : "Сагслах"}
    </button>
  );
}

export function WishlistButton({
  slug,
  variant = "icon",
  className,
}: {
  slug: string;
  variant?: "icon" | "chip";
  className?: string;
}) {
  const saved = wishlistStore.use().includes(slug);
  const label = saved ? "Хадгалснаас хасах" : "Хадгалах";
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={variant === "icon" ? label : undefined}
      onClick={() => toggleIn(wishlistStore, slug)}
      className={cn(
        "press flex items-center justify-center gap-2",
        variant === "icon"
          ? "size-9 rounded-full border border-white/85 bg-white/58 text-[#1f2633] backdrop-blur-md"
          : "glass-inset h-10 rounded-full px-4 text-sm font-medium",
        className,
      )}
    >
      <HeartIcon
        size={variant === "icon" ? 17 : 18}
        className={cn(
          "transition-[scale,color,fill] duration-200 ease-out",
          saved && "scale-110 fill-[#e06a4e] text-[#e06a4e]",
        )}
      />
      {variant === "chip" && (saved ? "Хадгалсан" : "Хадгалах")}
    </button>
  );
}

export function CompareButton({
  slug,
  variant = "icon",
  className,
}: {
  slug: string;
  variant?: "icon" | "chip";
  className?: string;
}) {
  const active = compareStore.use().includes(slug);
  const label = active ? "Харьцуулахаас хасах" : "Харьцуулах";
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={variant === "icon" ? label : undefined}
      title={variant === "icon" ? label : undefined}
      onClick={() => toggleIn(compareStore, slug, COMPARE_LIMIT)}
      className={cn(
        "press flex items-center justify-center gap-2 transition-colors duration-150",
        variant === "icon"
          ? "glass-inset size-10 shrink-0 rounded-full"
          : "glass-inset h-10 rounded-full px-4 text-sm font-medium",
        active ? "text-teal" : "text-ink",
        className,
      )}
    >
      <CompareIcon size={17} strokeWidth={2.1} />
      {variant === "chip" && (active ? "Харьцуулж байна" : "Харьцуулах")}
    </button>
  );
}

const PHONE = /^[5-9]\d{7}$/;

/** For sold-out items: leave a phone number to hear when it is back. */
export function NotifyButton({
  product,
  variant = "icon",
  className,
}: {
  product: Product;
  variant?: "icon" | "full";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const requested = notifyStore.use().some((r) => r.slug === product.slug);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={variant === "icon" ? "Ирэхэд мэдэгдэх" : undefined}
        title={variant === "icon" ? "Ирэхэд мэдэгдэх" : undefined}
        className={cn(
          "press flex items-center justify-center gap-2",
          variant === "icon"
            ? "glass-inset size-10 shrink-0 rounded-full text-ink"
            : "glass-inset h-12 rounded-full px-6 text-[15px] font-semibold",
          requested && "text-teal",
          className,
        )}
      >
        <BellIcon size={variant === "icon" ? 17 : 19} />
        {variant === "full" && (requested ? "Мэдэгдэл авахаар бүртгүүлсэн" : "Ирэхэд мэдэгдэх")}
      </button>
      <NotifySheet product={product} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function NotifySheet({
  product,
  open,
  onClose,
}: {
  product: Product;
  open: boolean;
  onClose: () => void;
}) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <Sheet
      open={open}
      onClose={() => {
        onClose();
        setDone(false);
        setError(null);
      }}
      title="Ирэхэд мэдэгдэх"
    >
      <div className="flex flex-col gap-4 px-5 pb-6 md:px-6">
        <p className="text-sm leading-relaxed text-mute">
          <span className="font-semibold text-ink">{product.name}</span> дахин ирэхэд бид танд
          мессежээр мэдэгдэнэ.
        </p>
        {done ? (
          <p
            role="status"
            className="glass-inset flex animate-[fade-in_200ms_ease-out] items-center gap-2 rounded-2xl px-4 py-3.5 text-sm"
          >
            <CheckIcon size={18} strokeWidth={2.4} className="shrink-0 text-teal" />
            Бүртгэлээ. Бараа ирэхэд мэдэгдэнэ.
          </p>
        ) : (
          <form
            noValidate
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              const phone = String(new FormData(event.currentTarget).get("phone") ?? "")
                .replace(/\D/g, "");
              if (!PHONE.test(phone)) {
                setError("8 оронтой утасны дугаар оруулна уу.");
                return;
              }
              // TODO(backend): send to the shop API instead of keeping it in the browser.
              notifyStore.update((list) => [
                ...list.filter((r) => r.slug !== product.slug),
                { slug: product.slug, phone, at: new Date().toISOString() },
              ]);
              setDone(true);
            }}
          >
            <label htmlFor={`notify-${product.slug}`} className="text-sm font-medium">
              Утасны дугаар
            </label>
            <input
              id={`notify-${product.slug}`}
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="9911 2233"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `notify-${product.slug}-error` : undefined}
              onInput={() => setError(null)}
              className="glass-inset h-12 rounded-full px-5 text-base outline-none focus-visible:outline-2 focus-visible:outline-[var(--focus)]"
            />
            {error && (
              <p id={`notify-${product.slug}-error`} className="text-sm text-accent">
                {error}
              </p>
            )}
            <button
              type="submit"
              className="press mt-1 h-12 rounded-full bg-btn text-[15px] font-semibold text-btn-ink"
            >
              Мэдэгдэл авах
            </button>
          </form>
        )}
      </div>
    </Sheet>
  );
}

/** The card's main action: add to cart, or the bell when it cannot be bought. */
export function CardAction({ product }: { product: Product }) {
  return canBuy(product) ? (
    <AddToCartButton product={product} />
  ) : (
    <NotifyButton product={product} />
  );
}
