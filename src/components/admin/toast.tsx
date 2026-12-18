"use client";

import { useSyncExternalStore } from "react";
import { ReturnIcon } from "@/components/icons";

/*
 * One short message at the bottom of the admin: "saved", or "deleted" with
 * an undo. A new message replaces the one on screen.
 */

type Toast = { id: number; text: string; undo?: () => void };

let current: Toast | null = null;
let count = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function dismiss() {
  clearTimeout(timer);
  current = null;
  emit();
}

/** Shows a message; with `undo` it stays longer and offers to take the action back. */
export function showToast(text: string, undo?: () => void) {
  clearTimeout(timer);
  current = { id: ++count, text, undo };
  emit();
  timer = setTimeout(dismiss, undo ? 7000 : 3200);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function Toaster() {
  const toast = useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+5rem)] z-50 flex justify-center px-4 lg:bottom-6"
    >
      {toast && (
        <div
          key={toast.id}
          className="toast glass pointer-events-auto flex min-h-12 max-w-full items-center gap-3 rounded-full py-1.5 pr-1.5 pl-5 text-sm font-medium"
        >
          <span className="min-w-0 truncate">{toast.text}</span>
          {toast.undo ? (
            <button
              type="button"
              onClick={() => {
                toast.undo?.();
                dismiss();
              }}
              className="press flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-ink px-3.5 text-[13px] font-semibold text-bg"
            >
              <ReturnIcon size={14} strokeWidth={2.4} />
              Буцаах
            </button>
          ) : (
            <span className="w-3.5" />
          )}
        </div>
      )}
    </div>
  );
}
