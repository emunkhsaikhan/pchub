"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertIcon,
  BoltIcon,
  CartIcon,
  CategoryGlyph,
  CheckIcon,
  CloseIcon,
  GaugeIcon,
  LinkIcon,
  PlusIcon,
} from "@/components/icons";
import { cartLineFor } from "@/components/product/product-actions";
import { Price, ProductMedia, StockLabel } from "@/components/product/product-bits";
import { ToolLink } from "@/components/product/tool-link";
import { Sheet } from "@/components/ui/sheet";
import type { Product } from "@/data/catalog";
import {
  buildIssues,
  conflictFor,
  estimatedWatts,
  recommendedPsu,
  slots,
  type Build,
  type SlotId,
} from "@/lib/builder";
import { cn } from "@/lib/cn";
import { canBuy } from "@/lib/catalog";
import { FPS_CALCULATOR_URL } from "@/lib/external-tools";
import { formatPrice } from "@/lib/format";
import { addToCart, buildStore, setCartOpen } from "@/lib/stores";

/**
 * The PC builder: pick a part for each slot, see whether the parts fit, the
 * power draw and the total, then put the whole build in the cart. The build
 * is saved in the browser, and a link carries it to someone else.
 */
export function BuilderView({ parts }: { parts: Record<SlotId, Product[]> }) {
  const params = useSearchParams();
  const saved = buildStore.use();
  const [picking, setPicking] = useState<SlotId | null>(null);
  const [copied, setCopied] = useState(false);

  // A shared link (/build?cpu=…&gpu=…) replaces the saved build once, then
  // the address goes back to /build.
  useEffect(() => {
    const shared: Record<string, string> = {};
    for (const slot of slots) {
      const slug = params.get(slot.id);
      if (slug && parts[slot.id].some((p) => p.slug === slug)) shared[slot.id] = slug;
    }
    if (Object.keys(shared).length) {
      buildStore.set(shared);
      window.history.replaceState(null, "", "/build");
    }
  }, [params, parts]);

  const build: Build = useMemo(() => {
    const result: Build = {};
    for (const slot of slots) {
      const product = parts[slot.id].find((p) => p.slug === saved[slot.id]);
      if (product) result[slot.id] = product;
    }
    return result;
  }, [saved, parts]);

  const issues = buildIssues(build);
  const errors = issues.filter((i) => i.level === "error");
  const chosen = slots.filter((s) => build[s.id]);
  const total = chosen.reduce((sum, s) => sum + (build[s.id]?.price ?? 0), 0);
  const watts = estimatedWatts(build);
  const psuWatts = build.psu?.compat?.watts;
  const complete = chosen.length === slots.length;

  function choose(slot: SlotId, product: Product | null) {
    buildStore.update((current) => {
      const next = { ...current };
      if (product) next[slot] = product.slug;
      else delete next[slot];
      return next;
    });
  }

  async function copyLink() {
    const query = new URLSearchParams(
      chosen.map((s) => [s.id, build[s.id]!.slug] as [string, string]),
    ).toString();
    await navigator.clipboard
      .writeText(`${window.location.origin}/build?${query}`)
      .catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  const pickingSlot = slots.find((s) => s.id === picking);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-8">
      <ol className="glass flex flex-col gap-2 rounded-[28px] p-2.5 md:rounded-[36px] md:p-3.5">
        {slots.map((slot) => {
          const product = build[slot.id];
          const slotIssues = issues.filter((i) => i.slots.includes(slot.id));
          const level = slotIssues.some((i) => i.level === "error")
            ? "error"
            : slotIssues.length
              ? "warn"
              : product
                ? "ok"
                : null;
          return (
            <li
              key={slot.id}
              className={cn(
                "glass-inset flex items-center gap-3 rounded-[22px] p-2.5 md:gap-4 md:p-3",
                level === "error" && "ring-1 ring-accent/45",
              )}
            >
              <span className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-soft text-accent md:size-16">
                {product?.image ? (
                  <ProductMedia image={product.image} glyph={slot.category} sizes="64px" className="scale-[1.14]" />
                ) : (
                  <CategoryGlyph name={slot.category} size={30} strokeWidth={3} />
                )}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-mono text-[11px] text-mute">{slot.label}</span>
                {product ? (
                  <>
                    <span className="truncate text-sm font-semibold md:text-[15px]">{product.name}</span>
                    <span className="truncate text-xs text-mute">{product.summary}</span>
                  </>
                ) : (
                  <span className="text-sm text-mute">Сонгоогүй</span>
                )}
              </span>
              {product && (
                <span className="hidden shrink-0 text-sm font-semibold tabular-nums sm:block">
                  {formatPrice(product.price)}
                </span>
              )}
              {level && (
                <span
                  title={slotIssues.map((i) => i.message).join(" ")}
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full",
                    level === "ok" && "bg-teal-soft text-teal",
                    level === "warn" && "bg-soft text-accent",
                    level === "error" && "bg-accent text-white",
                  )}
                >
                  {level === "ok" ? (
                    <CheckIcon size={15} strokeWidth={2.6} />
                  ) : (
                    <AlertIcon size={15} strokeWidth={2.6} />
                  )}
                  <span className="sr-only">
                    {level === "ok" ? "Тохирно" : slotIssues.map((i) => i.message).join(" ")}
                  </span>
                </span>
              )}
              <button
                type="button"
                onClick={() => setPicking(slot.id)}
                className={cn(
                  "press flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold",
                  product ? "glass-inset" : "bg-btn text-btn-ink",
                )}
              >
                {product ? "Солих" : (
                  <>
                    <PlusIcon size={16} strokeWidth={2.4} />
                    Сонгох
                  </>
                )}
              </button>
              {product && (
                <button
                  type="button"
                  aria-label={`${slot.label}: хасах`}
                  onClick={() => choose(slot.id, null)}
                  className="press grid size-9 shrink-0 place-items-center rounded-full text-mute hover:text-accent max-sm:hidden"
                >
                  <CloseIcon size={16} strokeWidth={2.2} />
                </button>
              )}
            </li>
          );
        })}
      </ol>

      <aside className="glass flex flex-col gap-5 rounded-[28px] p-5 md:rounded-[36px] md:p-6 lg:sticky lg:top-[7.5rem]">
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-mute">Сонгосон</span>
            <span className="font-semibold tabular-nums">
              {chosen.length}/{slots.length}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-ink/10">
            <div
              className="h-full origin-left rounded-full bg-teal transition-transform duration-500 ease-out"
              style={{ transform: `scaleX(${chosen.length / slots.length})` }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 rounded-[20px] bg-ink/4 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1.5 text-mute">
              <BoltIcon size={15} /> Зарцуулалт (ойролцоо)
            </span>
            <span className="font-semibold tabular-nums">{watts}W</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-mute">Зөвлөх тэжээл</span>
            <span className="font-semibold tabular-nums">{recommendedPsu(build)}W+</span>
          </div>
          {psuWatts && (
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ink/10">
              <div
                className={cn(
                  "h-full origin-left rounded-full transition-[transform,background-color] duration-500 ease-out",
                  watts > psuWatts ? "bg-accent" : "bg-teal",
                )}
                style={{ transform: `scaleX(${Math.min(watts / psuWatts, 1)})` }}
              />
            </div>
          )}
        </div>

        {issues.length > 0 ? (
          <ul className="flex flex-col gap-2" aria-live="polite">
            {issues.map((issue) => (
              <li
                key={issue.message}
                className={cn(
                  "flex gap-2 text-[13px] leading-snug",
                  issue.level === "error" ? "text-accent" : "text-mute",
                )}
              >
                <AlertIcon size={15} strokeWidth={2.6} className="mt-px shrink-0" />
                {issue.message}
              </li>
            ))}
          </ul>
        ) : chosen.length > 1 ? (
          <p className="flex items-center gap-2 text-[13px] text-teal">
            <CheckIcon size={15} strokeWidth={2.6} /> Сонгосон эд ангиуд хоорондоо тохирно.
          </p>
        ) : null}

        <div className="flex flex-col gap-1 border-t border-ink/8 pt-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-mute">Нийт</span>
            <span className="font-display text-2xl font-bold tabular-nums">{formatPrice(total)}</span>
          </div>
          {total > 0 && (
            <span className="text-right text-xs text-mute">
              Storepay: {formatPrice(Math.ceil(total / 4))} × 4
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={chosen.length === 0 || errors.length > 0}
            onClick={() => {
              for (const slot of chosen) addToCart(cartLineFor(build[slot.id]!));
              setCartOpen(true);
            }}
            className="press flex h-12 items-center justify-center gap-2 rounded-full bg-btn text-[15px] font-semibold text-btn-ink disabled:cursor-not-allowed disabled:opacity-45"
          >
            <CartIcon size={19} />
            {complete ? "Бүгдийг сагслах" : "Сонгосныг сагслах"}
          </button>
          {errors.length > 0 && (
            <p className="text-center text-xs text-accent">Тохирохгүй эд ангиудыг эхлээд солино уу.</p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              disabled={chosen.length === 0}
              onClick={copyLink}
              className="glass-inset press flex h-11 flex-1 items-center justify-center gap-2 rounded-full text-sm font-medium disabled:opacity-45"
            >
              {copied ? <CheckIcon size={16} strokeWidth={2.4} className="text-teal" /> : <LinkIcon size={16} />}
              <span aria-live="polite">{copied ? "Хуулагдлаа" : "Холбоос хуулах"}</span>
            </button>
            <button
              type="button"
              disabled={chosen.length === 0}
              onClick={() => buildStore.set({})}
              className="glass-inset press h-11 rounded-full px-4 text-sm font-medium disabled:opacity-45"
            >
              Цэвэрлэх
            </button>
          </div>
          <ToolLink
            href={FPS_CALCULATOR_URL}
            icon={<GaugeIcon size={18} />}
            title="FPS тооцоолуур"
            note="HowManyFPS дээр сонгосон процессор, видео картаа оруулаад FPS-ийг үзнэ"
            className="mt-1"
          />
          <p className="pt-1 text-center text-xs leading-relaxed text-mute">
            Угсралт, тохиргоог манай инженер хийж өгнө. Асуух зүйл байвал{" "}
            <Link href="/delivery" className="font-medium text-ink underline-offset-2 hover:underline">
              холбогдоорой
            </Link>
            .
          </p>
        </div>
      </aside>

      <Sheet
        open={picking !== null}
        onClose={() => setPicking(null)}
        title={pickingSlot ? `${pickingSlot.label} сонгох` : ""}
        variant="side"
      >
        {pickingSlot && (
          <PartList
            slot={pickingSlot.id}
            options={parts[pickingSlot.id]}
            build={build}
            onPick={(product) => {
              choose(pickingSlot.id, product);
              setPicking(null);
            }}
          />
        )}
      </Sheet>
    </div>
  );
}

/** The parts for one slot: the ones that fit first, clashes marked with the reason. */
function PartList({
  slot,
  options,
  build,
  onPick,
}: {
  slot: SlotId;
  options: Product[];
  build: Build;
  onPick: (product: Product) => void;
}) {
  const rows = options
    .map((product) => ({ product, conflict: conflictFor(build, slot, product) }))
    .sort(
      (a, b) =>
        Number(!canBuy(a.product)) - Number(!canBuy(b.product)) ||
        Number(Boolean(a.conflict)) - Number(Boolean(b.conflict)) ||
        a.product.price - b.product.price,
    );

  return (
    <ul className="flex flex-col gap-2 overflow-y-auto px-4 pb-6 md:px-5">
      {rows.map(({ product, conflict }) => {
        const selected = build[slot]?.slug === product.slug;
        const buyable = canBuy(product);
        return (
          <li key={product.slug}>
            <button
              type="button"
              disabled={!buyable}
              aria-pressed={selected}
              onClick={() => onPick(product)}
              className={cn(
                "glass-inset press flex w-full items-center gap-3 rounded-[20px] p-2.5 text-left disabled:cursor-not-allowed disabled:opacity-50",
                selected && "ring-2 ring-teal",
                conflict && buyable && "opacity-75",
              )}
            >
              <span className="relative size-14 shrink-0 overflow-hidden rounded-2xl bg-glass">
                <ProductMedia
                  image={product.image}
                  glyph={product.category}
                  sizes="56px"
                  className={product.image ? "scale-[1.14]" : undefined}
                  glyphClassName="size-7 md:size-7"
                />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-sm leading-snug font-semibold">{product.name}</span>
                <span className="truncate text-xs text-mute">{product.summary}</span>
                {conflict ? (
                  <span className="flex items-start gap-1 text-xs text-accent">
                    <AlertIcon size={13} strokeWidth={2.6} className="mt-px shrink-0" />
                    {conflict}
                  </span>
                ) : (
                  <StockLabel product={product} />
                )}
              </span>
              <Price price={product.price} size="sm" className="shrink-0 flex-col items-end gap-y-0" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
