"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

export type HeroSlide = {
  /** Banner image URL, or null to show the empty-slot placeholder. */
  src: string | null;
  alt: string;
  href?: string;
};

const AUTOPLAY_MS = 5000;

// Small glass circles at the edges.
const arrowClass =
  "glass absolute top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full text-ink transition-[scale,filter] duration-150 ease-out hover:brightness-105 active:scale-95 md:size-11";
const SWIPE_THRESHOLD_PX = 40;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

/**
 * Full-bleed banner slider: image-only slides, prev/next arrows and slide dots.
 * Advances on its own unless the visitor is hovering, focused inside, or
 * prefers reduced motion.
 */
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  // Slides shown so far. Banner images mount only once needed, so a visitor
  // who leaves after the first slide does not download all of them.
  const [seen, setSeen] = useState<ReadonlySet<number>>(() => new Set([0]));
  const [paused, setPaused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const touchStartX = useRef<number | null>(null);

  const next = (index + 1) % count;

  function show(target: number) {
    const i = ((target % count) + count) % count;
    setIndex(i);
    setSeen((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
  }

  useEffect(() => {
    if (paused || reducedMotion || count < 2) return;
    const timer = window.setTimeout(() => {
      setIndex(next);
      setSeen((prev) => (prev.has(next) ? prev : new Set(prev).add(next)));
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [paused, reducedMotion, count, next]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Онцлох баннер"
      className="relative aspect-[1440/380] max-h-[520px] min-h-[200px] w-full overflow-hidden bg-hero [--focus:#fff]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") show(index - 1);
        if (event.key === "ArrowRight") show(index + 1);
      }}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0].clientX;
      }}
      onTouchEnd={(event) => {
        if (touchStartX.current === null) return;
        const delta = event.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) > SWIPE_THRESHOLD_PX) show(delta < 0 ? index + 1 : index - 1);
      }}
    >
      {slides.map((slide, i) => {
        const active = i === index;
        const content = slide.src ? (
          (seen.has(i) || i === next) && (
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              sizes="100vw"
              preload={i === 0}
              loading={i === 0 ? "eager" : undefined}
              fetchPriority={i === 0 ? "high" : undefined}
              className="object-cover"
            />
          )
        ) : (
          <EmptyBanner position={i + 1} count={count} />
        );

        return (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${count}`}
            aria-hidden={!active}
            className={cn(
              // Crossfade: the incoming banner fades over the outgoing one.
              "absolute inset-0 transition-opacity duration-500 ease-in-out",
              active ? "z-10 opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            {/* The incoming photo settles from a slight zoom while it fades in. */}
            <div
              className={cn(
                "absolute inset-0 transition-transform duration-[900ms] ease-out motion-reduce:transition-none",
                active ? "scale-100" : "scale-[1.03] motion-reduce:scale-100",
              )}
            >
            {slide.href ? (
              <Link
                href={slide.href}
                tabIndex={active ? 0 : -1}
                className="absolute inset-0 -outline-offset-4"
              >
                {content}
              </Link>
            ) : (
              content
            )}
            </div>
          </div>
        );
      })}

      {/* Keeps the dots readable over any photo. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-linear-to-t from-[#0b0e14]/45 to-transparent"
      />

      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Өмнөх баннер"
            onClick={() => show(index - 1)}
            className={cn(arrowClass, "left-3 md:left-6")}
          >
            <ChevronLeftIcon size={20} strokeWidth={2.2} />
          </button>
          <button
            type="button"
            aria-label="Дараах баннер"
            onClick={() => show(index + 1)}
            className={cn(arrowClass, "right-3 md:right-6")}
          >
            <ChevronRightIcon size={20} strokeWidth={2.2} />
          </button>

          <div className="absolute inset-x-0 bottom-3 z-20 flex items-center justify-center md:bottom-5">
            {slides.map((_, i) => {
              const active = i === index;
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`${i + 1}-р баннер`}
                  aria-current={active ? "true" : undefined}
                  onClick={() => show(i)}
                  className="group grid h-6 min-w-6 place-items-center px-1"
                >
                  <span
                    className={cn(
                      // The active dot grows into a bar: on-screen change, ease-in-out.
                      "block h-1.5 rounded-full transition-[width,background-color] duration-300 ease-in-out",
                      active ? "w-6 bg-white" : "w-1.5 bg-white/45 group-hover:bg-white/75",
                    )}
                  />
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

// Where the two soft glows sit on each empty slot, so the slots look distinct.
const GLOW_SPOTS = [
  ["18% 30%", "82% 70%"],
  ["75% 25%", "22% 78%"],
  ["50% 10%", "50% 95%"],
  ["12% 70%", "88% 28%"],
] as const;

/** Shown in a banner slot that has no image yet. */
function EmptyBanner({ position, count }: { position: number; count: number }) {
  const [peach, teal] = GLOW_SPOTS[(position - 1) % GLOW_SPOTS.length];

  return (
    <div
      className="absolute inset-0 grid place-items-center"
      style={{
        backgroundImage: [
          `radial-gradient(42% 70% at ${peach}, rgba(241,195,170,0.3), transparent 70%)`,
          `radial-gradient(42% 70% at ${teal}, rgba(79,167,159,0.34), transparent 70%)`,
          "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px)",
          "linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
        ].join(", "),
        backgroundSize: "auto, auto, 48px 48px, 48px 48px",
      }}
    >
      <div className="text-center font-mono">
        <div className="text-xs font-medium tracking-[0.14em] text-hero-kicker">
          БАННЕР {position} / {count}
        </div>
        <div className="mt-2 text-[13px] text-hero-mute">1440 × 380 зураг</div>
      </div>
    </div>
  );
}
