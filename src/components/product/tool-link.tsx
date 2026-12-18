import type { ReactNode } from "react";
import { ExternalIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

/** A row that opens a tool on another site (FPS calculator, mouse shape compare) in a new tab. */
export function ToolLink({
  href,
  icon,
  title,
  note,
  className,
}: {
  href: string;
  icon: ReactNode;
  title: string;
  note: string;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cn("glass-inset press group flex items-center gap-3 rounded-[20px] px-4 py-3", className)}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-soft text-teal">{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs leading-snug text-mute">{note}</span>
      </span>
      <ExternalIcon
        size={16}
        className="shrink-0 text-mute transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
      />
      <span className="sr-only">(шинэ цонхонд нээгдэнэ)</span>
    </a>
  );
}
