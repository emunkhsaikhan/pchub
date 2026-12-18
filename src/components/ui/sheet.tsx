"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { CloseIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

/**
 * A modal sheet on the native <dialog>: a drawer from the right ("side") or a
 * centred dialog that rises from the bottom on phones ("center"). Clicking
 * the backdrop or pressing Escape closes it. Styles: `.sheet` in globals.css.
 */
export function Sheet({
  open,
  onClose,
  title,
  variant = "center",
  className,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  variant?: "side" | "center";
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={cn("sheet", variant === "side" ? "sheet--side" : "sheet--center")}
      onClose={onClose}
      onCancel={(event) => {
        // Escape: let React state drive the close so it animates.
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // A click on the dialog itself (not its panel) is a click on the backdrop.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          "glass flex max-h-full flex-col overflow-hidden text-ink",
          variant === "side"
            ? "h-full rounded-l-[28px]"
            : "rounded-t-[28px] sm:rounded-[28px]",
          className,
        )}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 px-5 pt-5 pb-3 md:px-6">
          <h2 className="font-display text-lg font-bold tracking-[-0.02em]">{title}</h2>
          <button
            type="button"
            aria-label="Хаах"
            onClick={onClose}
            className="press grid size-9 place-items-center rounded-full text-mute hover:text-ink"
          >
            <CloseIcon size={18} strokeWidth={2.2} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
