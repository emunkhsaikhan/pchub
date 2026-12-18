"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { useRouter } from "next/navigation";
import {
  CategoryGlyph,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  GaugeIcon,
  LinkIcon,
  ReturnIcon,
  ShareIcon,
  ShieldIcon,
  StoreIcon,
  TruckIcon,
} from "@/components/icons";
import { QtyStepper } from "@/components/ui/qty-stepper";
import type { Product } from "@/data/catalog";
import { shopPolicy } from "@/data/site";
import { cn } from "@/lib/cn";
import { canBuy, maxQty, stockState, storepayParts } from "@/lib/catalog";
import { FPS_CALCULATOR_URL, eloshapesUrl } from "@/lib/external-tools";
import { formatPrice } from "@/lib/format";
import { addToCart, rememberViewed } from "@/lib/stores";
import {
  AddToCartButton,
  CompareButton,
  NotifyButton,
  WishlistButton,
  cartLineFor,
} from "./product-actions";
import { Price, ProductBadges, StockLabel } from "./product-bits";
import { ToolLink } from "./tool-link";

/** Price, stock, quantity, buy buttons and the shop's promises, beside the photo. */
export function BuyBox({
  product,
  categoryName,
}: {
  product: Product;
  categoryName: string;
}) {
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const buyable = canBuy(product);
  const state = stockState(product);

  useEffect(() => rememberViewed(product.slug), [product.slug]);

  return (
    <>
      <div className="glass flex flex-col gap-5 rounded-[28px] p-5 md:rounded-[36px] md:p-7">
        <div className="flex flex-col gap-2.5">
          <ProductBadges product={product} />
          <span className="font-mono text-xs tracking-wide text-mute uppercase">
            {product.brand} · {categoryName}
          </span>
          <h1 className="font-display text-[26px] leading-[1.15] font-bold tracking-[-0.02em] md:text-[32px]">
            {product.name}
          </h1>
          <p className="text-sm leading-relaxed text-mute">{product.summary}</p>
        </div>

        <div className="flex flex-col gap-2">
          <Price price={product.price} oldPrice={product.oldPrice} size="lg" />
          <StockLabel product={product} className="text-[13px]" />
          {state === "preorder" && (
            <p className="text-[13px] leading-relaxed text-mute">
              Одоогоор агуулахад байхгүй. Захиалснаас хойш {product.preorder}-т
              ирнэ.
            </p>
          )}
        </div>

        {buyable && <StorepayBreakdown price={product.price * qty} />}

        <div ref={buttonsRef} className="flex flex-col gap-2.5">
          {buyable ? (
            <>
              <div className="flex flex-wrap gap-2.5">
                <QtyStepper
                  value={qty}
                  max={maxQty(product)}
                  onChange={setQty}
                  label="Тоо ширхэг"
                />
                <AddToCartButton
                  product={product}
                  variant="full"
                  qty={qty}
                  className="min-w-40 flex-1"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  addToCart(cartLineFor(product), qty);
                  router.push("/checkout");
                }}
                className="glass-inset press h-12 rounded-full text-[15px] font-semibold"
              >
                Шууд худалдан авах
              </button>
            </>
          ) : (
            <NotifyButton product={product} variant="full" />
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <WishlistButton slug={product.slug} variant="chip" />
          <CompareButton slug={product.slug} variant="chip" />
          <ShareButton name={product.name} />
        </div>

        {product.eloshapes && (
          <ToolLink
            href={eloshapesUrl([product.eloshapes])}
            icon={<CategoryGlyph name="mouse" strokeWidth={1.9} className="size-[18px]" />}
            title="Хэлбэр, хэмжээг харьцуулах"
            note="EloShapes дээр өөр хулганатай давхарлаж үзнэ"
          />
        )}
        {product.category === "pc" && (
          <ToolLink
            href={FPS_CALCULATOR_URL}
            icon={<GaugeIcon size={18} />}
            title="FPS тооцоолуур"
            note="HowManyFPS дээр процессор, видео картаа сонгоод тоглоом бүрийн FPS-ийг үзнэ"
          />
        )}

        <ul className="grid gap-3 border-t border-ink/8 pt-5 text-[13px] sm:grid-cols-2">
          <Assurance
            icon={<ShieldIcon size={18} />}
            title={`${product.warrantyMonths} сарын баталгаа`}
          />
          <Assurance
            icon={<TruckIcon size={18} />}
            title={`Хүргэлт ${shopPolicy.deliveryTime}`}
            note={`${formatPrice(shopPolicy.freeDeliveryFrom)}-с дээш үнэгүй`}
          />
          <Assurance
            icon={<ReturnIcon size={18} />}
            title={`${shopPolicy.returnDays} хоногт буцаах`}
          />
          <Assurance
            icon={<StoreIcon size={18} />}
            title="Дэлгүүрээс очиж авах"
            note={shopPolicy.hours}
          />
        </ul>
      </div>
      {/* Outside the glass card: its backdrop-filter would pin a fixed child to the card. */}
      <StickyBuyBar product={product} watch={buttonsRef} qty={qty} />
    </>
  );
}

function Assurance({
  icon,
  title,
  note,
}: {
  icon: ReactNode;
  title: string;
  note?: string;
}) {
  return (
    <li className="flex items-start gap-2.5">
      <span className="mt-px text-teal">{icon}</span>
      <span className="flex flex-col">
        <span className="font-medium">{title}</span>
        {note && <span className="text-xs text-mute">{note}</span>}
      </span>
    </li>
  );
}

/** "4 × 55,000₮" with the full schedule a tap away. */
function StorepayBreakdown({ price }: { price: number }) {
  const parts = storepayParts(price);
  return (
    <details className="group glass-inset rounded-[20px] px-4 py-3">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm [&::-webkit-details-marker]:hidden">
        <span>
          <span className="font-semibold">Storepay</span>
          <span className="text-mute"> · 4 хувааж, хүүгүй: </span>
          <span className="font-semibold tabular-nums">
            {formatPrice(parts[0].amount)} × 4
          </span>
        </span>
        <ChevronDownIcon
          size={16}
          className="shrink-0 text-mute transition-transform duration-200 ease-out group-open:rotate-180"
        />
      </summary>
      <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {parts.map((part, i) => (
          <li
            key={part.label}
            className="flex flex-col gap-0.5 rounded-2xl bg-ink/4 px-3 py-2"
          >
            <span className="font-mono text-[11px] text-mute">
              {i + 1}. {part.label}
            </span>
            <span className="text-sm font-semibold tabular-nums">
              {formatPrice(part.amount)}
            </span>
          </li>
        ))}
      </ol>
    </details>
  );
}

function ShareButton({ name }: { name: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        const url = window.location.href;
        // Phones: the system share sheet (Messenger, Viber…). Elsewhere: copy the link.
        if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
          await navigator.share({ title: name, url }).catch(() => {});
          return;
        }
        await navigator.clipboard.writeText(url).catch(() => {});
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      className="glass-inset press flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium"
    >
      {copied ? (
        <CheckIcon size={17} strokeWidth={2.4} className="text-teal" />
      ) : (
        <ShareIcon size={17} className="max-sm:hidden" />
      )}
      {!copied && <LinkIcon size={17} className="sm:hidden" />}
      <span aria-live="polite">{copied ? "Хуулагдлаа" : "Хуваалцах"}</span>
    </button>
  );
}

/**
 * Phones: once the buy buttons scroll out of view, a bar with the price and
 * the main action stays above the bottom nav.
 */
function StickyBuyBar({
  product,
  watch,
  qty,
}: {
  product: Product;
  watch: RefObject<HTMLDivElement | null>;
  qty: number;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = watch.current;
    if (!target) return;
    // Shown once the buy buttons are above the screen. A scroll check, not an
    // IntersectionObserver: a jump straight past the buttons never crosses
    // the edge of the screen, so an observer would not fire.
    let frame = 0;
    const check = () => {
      frame = 0;
      setVisible(target.getBoundingClientRect().bottom < 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [watch]);

  return (
    <div
      aria-hidden={!visible}
      inert={!visible}
      className={cn(
        "glass fixed inset-x-3 bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+4.75rem)] z-30 flex items-center gap-3 rounded-full p-1.5 pl-5 lg:hidden",
        "transition-[opacity,translate] duration-200 ease-out motion-reduce:translate-y-0",
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0",
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-xs text-mute">{product.name}</span>
        <span className="text-[15px] font-semibold tabular-nums">
          {formatPrice(product.price)}
        </span>
      </span>
      {canBuy(product) ? (
        <AddToCartButton
          product={product}
          variant="full"
          qty={qty}
          className="h-11 px-5"
        />
      ) : (
        <span className="flex items-center gap-1.5 pr-4 text-sm text-mute">
          <ClockIcon size={15} /> Дууссан
        </span>
      )}
    </div>
  );
}
