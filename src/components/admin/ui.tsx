"use client";

import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { CategoryGlyph, ChevronDownIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import { useStoredImage } from "@/lib/admin/images";
import type { AdminProduct } from "@/lib/admin/products";

/*
 * The admin's shared pieces. Same glass, buttons and pills as the shop, at a
 * smaller size: people work in these screens all day.
 */

/** A page's title, a line about what is on it, and its main actions. */
export function PageHeader({
  title,
  note,
  children,
}: {
  title: string;
  note?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="font-display text-[26px] leading-tight font-bold tracking-[-0.02em]">{title}</h1>
        {note && <p className="text-sm text-mute">{note}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}

export function Panel({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn("glass rounded-[24px] md:rounded-[28px]", className)} {...props} />;
}

/** The peach main action. */
export const primaryButton =
  "press inline-flex h-11 items-center justify-center gap-2 rounded-full bg-btn px-5 text-sm font-semibold text-btn-ink disabled:cursor-not-allowed disabled:opacity-45";

/** A quieter action beside it. */
export const quietButton =
  "glass-inset press inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-45";

/** A square icon-only button in a list row. */
export const iconButton =
  "press grid size-10 shrink-0 place-items-center rounded-full text-mute transition-colors duration-150 ease-out hover:bg-soft hover:text-ink";

export const fieldClass =
  "glass-inset h-11 w-full rounded-full px-4 text-sm outline-none placeholder:text-mute/80 focus-visible:ring-2 focus-visible:ring-teal aria-invalid:ring-2 aria-invalid:ring-accent/70";

/** A labelled input, with a hint or an error under it. */
export function Field({
  label,
  hint,
  error,
  className,
  ...input
}: { label: string; hint?: string; error?: string; className?: string } & ComponentProps<"input">) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;
  // The note sits outside the label, so it is read as a description and not
  // as part of the field's name.
  return (
    <div className={cn("flex flex-col gap-1.5 text-sm", className)}>
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <input
        {...input}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? noteId : undefined}
        className={fieldClass}
      />
      {note && (
        <span id={noteId} className={cn("text-xs", error ? "text-accent" : "text-mute")}>
          {note}
        </span>
      )}
    </div>
  );
}

/** A dropdown in the same shape as the text fields, with its arrow. */
export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <span className={cn("relative block", className)}>
      <select {...props} className={cn(fieldClass, "appearance-none pr-10")}>
        {children}
      </select>
      <ChevronDownIcon
        size={16}
        className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-mute"
      />
    </span>
  );
}

type Tone = "attention" | "good" | "quiet";

/** A small status pill: a dot and a word. */
export function Chip({ tone = "quiet", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap",
        tone === "attention" && "bg-btn text-btn-ink",
        tone === "good" && "bg-teal-soft text-ink",
        tone === "quiet" && "bg-soft text-mute",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          tone === "attention" && "bg-btn-ink",
          tone === "good" && "bg-teal",
          tone === "quiet" && "bg-mute/60",
        )}
      />
      {children}
    </span>
  );
}

/** An on/off switch with a 44px touch area. */
export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="group grid h-11 w-12 shrink-0 place-items-center"
    >
      <span
        className={cn(
          "relative block h-6 w-10 rounded-full transition-colors duration-200 ease-out",
          checked ? "bg-[#2f7f78] dark:bg-teal" : "bg-ink/20",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.22)] transition-transform duration-200 ease-out group-active:scale-90 motion-reduce:transition-none",
            checked && "translate-x-4",
          )}
        />
      </span>
    </button>
  );
}

/** A row of choices where one is picked: list filters. */
export function Segments<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; count?: number }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((option) => {
        const picked = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={picked}
            onClick={() => onChange(option.value)}
            className={cn(
              "press flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors duration-150 ease-out",
              picked ? "bg-ink text-bg" : "glass-inset text-ink",
            )}
          >
            {option.label}
            {option.count != null && (
              <span className={cn("tabular-nums", picked ? "text-bg/70" : "text-mute")}>{option.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * A number edited in place in a list (price, stock). Saved when the field is
 * left or Enter is pressed; Escape puts the old value back.
 */
export function InlineNumber({
  value,
  onCommit,
  label,
  suffix,
  className,
}: {
  value: number;
  onCommit: (value: number) => void;
  label: string;
  suffix: string;
  className?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const cancelled = useRef(false);

  // Reads what is in the field itself, so a fast Enter never saves a stale value.
  function finish(text: string) {
    setDraft(null);
    const digits = text.replace(/\D/g, "");
    if (cancelled.current || digits === "") {
      cancelled.current = false;
      return;
    }
    const next = Number(digits);
    if (next !== value) {
      onCommit(next);
      setSaved(true);
      setTimeout(() => setSaved(false), 900);
    }
  }

  return (
    <label
      className={cn(
        "glass-inset flex h-10 items-center gap-1 rounded-full pr-3 pl-3.5 text-sm transition-shadow duration-200 ease-out focus-within:ring-2 focus-within:ring-teal",
        saved && "ring-2 ring-teal/70",
        className,
      )}
    >
      <span className="sr-only">{label}</span>
      <input
        inputMode="numeric"
        value={draft ?? value.toLocaleString("en-US")}
        onChange={(event) => setDraft(event.target.value)}
        onFocus={(event) => {
          // Editing happens on the bare number; the separators come back on leaving.
          const input = event.currentTarget;
          setDraft(String(value));
          requestAnimationFrame(() => {
            if (document.activeElement === input) input.select();
          });
        }}
        onBlur={(event) => finish(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
          if (event.key === "Escape") {
            cancelled.current = true;
            event.currentTarget.blur();
          }
        }}
        className="no-spin w-full min-w-0 bg-transparent text-right font-medium tabular-nums outline-none"
      />
      <span aria-hidden="true" className="text-mute">
        {suffix}
      </span>
    </label>
  );
}

/** A product's cover: an uploaded photo, the catalog photo, or its category drawing. */
export function Thumb({
  product,
  className,
}: {
  product: Pick<AdminProduct, "photos" | "image" | "category">;
  className?: string;
}) {
  const stored = useStoredImage(product.photos[0]);
  const src = product.photos.length > 0 ? stored : product.image;
  return (
    <span className={cn("grid shrink-0 place-items-center overflow-hidden bg-glass", className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- a blob: URL from the browser's image store cannot go through the image optimizer
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        <CategoryGlyph name={product.category} strokeWidth={1.8} className="size-1/2 text-teal opacity-80" />
      )}
    </span>
  );
}

/** What a list shows when nothing matches, with a way forward. */
export function Empty({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <h2 className="font-display text-lg font-bold">{title}</h2>
      <p className="max-w-sm text-sm leading-relaxed text-mute">{text}</p>
      {children}
    </div>
  );
}
