"use client";

import { useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightIcon, CloseIcon, SearchIcon } from "@/components/icons";
import { ProductMedia } from "@/components/product/product-bits";
import { cn } from "@/lib/cn";
import type { SearchEntry } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

const MAX_SUGGESTIONS = 6;

function normalize(text: string) {
  return text.toLocaleLowerCase("mn").replace(/\s+/g, " ").trim();
}

/**
 * Header search. Collapsed it is a round button; opened it becomes a field
 * with a close button, and suggests products as you type. Enter opens the
 * highlighted suggestion, or the full results in the catalog.
 * Styles live in globals.css under `.search`.
 */
export function HeaderSearch({ index }: { index: SearchEntry[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  // The list shows only while focus is inside the search.
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const results = useMemo(() => {
    const words = normalize(query).split(" ").filter(Boolean);
    if (words.length === 0) return [];
    return index
      .filter((entry) => {
        const text = normalize(`${entry.name} ${entry.brand} ${entry.category}`);
        return words.every((w) => text.includes(w));
      })
      .slice(0, MAX_SUGGESTIONS);
  }, [index, query]);

  const showList = open && focused && query.trim().length > 0;

  function reset() {
    setQuery("");
    setActive(-1);
  }

  function close() {
    setOpen(false);
    reset();
    triggerRef.current?.focus();
  }

  function go(href: string) {
    setOpen(false);
    reset();
    inputRef.current?.blur();
    router.push(href);
  }

  return (
    // Positioned from md up, so the list sits under the field; on phones the
    // open field covers the header row and the list spans it.
    <div
      className="md:relative"
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <form
        role="search"
        action="/catalog"
        data-open={open}
        className="search glass"
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            event.preventDefault();
            close();
          } else if (event.key === "ArrowDown" && results.length) {
            event.preventDefault();
            setActive((i) => (i + 1) % results.length);
          } else if (event.key === "ArrowUp" && results.length) {
            event.preventDefault();
            setActive((i) => (i <= 0 ? results.length - 1 : i - 1));
          }
        }}
        onSubmit={(event) => {
          event.preventDefault();
          const q = query.trim();
          // Nothing typed: keep the field open instead of searching for nothing.
          if (!q) {
            inputRef.current?.focus();
            return;
          }
          const picked = results[active];
          go(picked ? `/product/${picked.slug}` : `/catalog?q=${encodeURIComponent(q)}`);
        }}
      >
        <button
          ref={triggerRef}
          type={open ? "submit" : "button"}
          aria-label="Хайх"
          aria-expanded={open}
          aria-controls="site-search-input"
          className="search__trigger"
          onClick={(event) => {
            if (open) return;
            event.preventDefault();
            setOpen(true);
            // preventScroll: the field is still clipped, and focusing it would
            // otherwise scroll the pill's contents sideways.
            inputRef.current?.focus({ preventScroll: true });
          }}
        >
          <SearchIcon size={22} />
        </button>
        <input
          ref={inputRef}
          id="site-search-input"
          name="q"
          type="text"
          role="combobox"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="Бүтээгдэхүүн хайх…"
          aria-label="Бүтээгдэхүүн хайх"
          aria-hidden={!open}
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          tabIndex={open ? 0 : -1}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(-1);
          }}
          className="search__input"
        />
        <button
          type="button"
          aria-label="Хайлтыг хаах"
          aria-hidden={!open}
          tabIndex={open ? 0 : -1}
          className="search__close"
          onClick={close}
        >
          <CloseIcon size={18} strokeWidth={2.2} />
        </button>
      </form>

      <div
        id={listId}
        role="listbox"
        aria-label="Санал болгох бараа"
        // Fades in under the field; closed it is hidden from everyone.
        hidden={!showList}
        className="glass absolute top-[calc(100%+8px)] right-0 left-0 z-40 animate-[fade-in_150ms_ease-out] overflow-hidden rounded-[24px] p-2 md:right-auto md:w-[360px]"
      >
        {results.length === 0 ? (
          <p className="px-3 py-3 text-sm text-mute">Илэрц олдсонгүй.</p>
        ) : (
          results.map((entry, i) => (
            <div
              key={entry.slug}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              // mousedown: fires before the input's blur.
              onMouseDown={(event) => {
                event.preventDefault();
                go(`/product/${entry.slug}`);
              }}
              onMouseEnter={() => setActive(i)}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-2xl px-2 py-2 transition-colors duration-100",
                i === active && "bg-ink/6",
              )}
            >
              <span className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-glass">
                <ProductMedia
                  image={entry.image}
                  glyph={entry.glyph}
                  sizes="44px"
                  className={entry.image ? "scale-[1.14]" : undefined}
                  glyphClassName="size-6 md:size-6"
                />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">{entry.name}</span>
                <span className="font-mono text-[11px] text-mute">{entry.category}</span>
              </span>
              <span className="shrink-0 text-[13px] font-semibold tabular-nums">
                {formatPrice(entry.price)}
              </span>
            </div>
          ))
        )}
        <button
          type="button"
          onMouseDown={(event) => {
            event.preventDefault();
            go(`/catalog?q=${encodeURIComponent(query.trim())}`);
          }}
          className="mt-1 flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-sm font-medium text-accent hover:bg-ink/6"
        >
          «{query.trim()}» бүх илэрц
          <ArrowRightIcon size={16} />
        </button>
      </div>
    </div>
  );
}
