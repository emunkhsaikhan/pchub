"use client";

import { MinusIcon, PlusIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

/** − 1 + control. The minus at 1 is disabled unless removing is allowed. */
export function QtyStepper({
  value,
  max,
  onChange,
  label,
  allowZero,
  size = "md",
}: {
  value: number;
  max: number;
  onChange: (next: number) => void;
  label: string;
  /** The minus goes down to 0 (removes the line). */
  allowZero?: boolean;
  size?: "sm" | "md";
}) {
  const min = allowZero ? 0 : 1;
  const button =
    "press grid place-items-center rounded-full text-ink disabled:cursor-not-allowed disabled:opacity-35 hover:enabled:bg-ink/6";
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "glass-inset inline-flex items-center rounded-full",
        size === "sm" ? "h-9 p-0.5" : "h-12 p-1",
      )}
    >
      <button
        type="button"
        aria-label="Хасах"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className={cn(button, size === "sm" ? "size-8" : "size-10")}
      >
        <MinusIcon size={size === "sm" ? 15 : 17} strokeWidth={2.2} />
      </button>
      <span
        aria-live="polite"
        className={cn(
          "text-center font-semibold tabular-nums",
          size === "sm" ? "w-7 text-sm" : "w-9 text-[15px]",
        )}
      >
        {value}
      </span>
      <button
        type="button"
        aria-label="Нэмэх"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={cn(button, size === "sm" ? "size-8" : "size-10")}
      >
        <PlusIcon size={size === "sm" ? 15 : 17} strokeWidth={2.2} />
      </button>
    </div>
  );
}
