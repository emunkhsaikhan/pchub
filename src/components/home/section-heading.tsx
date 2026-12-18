import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";

/** A mono kicker, the section title, and a "see all" link on the right. */
export function SectionHeading({
  kicker,
  title,
  href,
}: {
  kicker: string;
  title: string;
  href: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div>
        <div className="font-mono text-xs text-mute">{kicker}</div>
        <h2 className="mt-1.5 font-display text-[26px] leading-tight font-bold tracking-[-0.02em] md:text-[32px]">
          {title}
        </h2>
      </div>
      <Link
        href={href}
        className="group inline-flex items-center gap-1.5 py-1 text-sm font-medium text-accent"
      >
        Бүгдийг үзэх
        {/* Hover: the arrow nudges toward where the link goes. */}
        <ArrowRightIcon
          size={15}
          strokeWidth={2.2}
          className="transition-transform duration-200 ease-out group-hover:translate-x-[3px] motion-reduce:transition-none"
        />
      </Link>
    </div>
  );
}
