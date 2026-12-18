import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/catalog/catalog-page";
import { cn } from "@/lib/cn";

/**
 * The frame of a text page (delivery, FAQ, about, terms…): breadcrumbs, the
 * heading, an optional opening line, then the page's sections.
 */
export function InfoPage({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="shell flex flex-col gap-6 pt-6 md:gap-8 md:pt-8">
      <div className="flex flex-col gap-2">
        <Breadcrumbs items={[{ label: "Нүүр", href: "/" }, { label: title }]} />
        <h1 className="font-display text-[30px] leading-tight font-bold tracking-[-0.02em] md:text-[38px]">
          {title}
        </h1>
        {lead && <p className="max-w-[65ch] leading-relaxed text-mute">{lead}</p>}
      </div>
      {children}
    </div>
  );
}

/** Two columns of sections from `md` up; a `wide` section spans both. */
export function InfoGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 md:grid-cols-2 md:gap-5">{children}</div>;
}

/** One glass card with a heading. `id` lets other pages link to it (`/delivery#returns`). */
export function InfoSection({
  id,
  icon,
  title,
  wide,
  children,
}: {
  id?: string;
  icon?: ReactNode;
  title: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        "glass flex scroll-mt-32 flex-col gap-4 rounded-[28px] p-5 md:rounded-[36px] md:p-7",
        wide && "md:col-span-2",
      )}
    >
      <h2 className="flex items-center gap-3 font-display text-xl font-bold tracking-[-0.02em]">
        {icon && (
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-soft text-accent">
            {icon}
          </span>
        )}
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Bulleted points inside a section. Children are `<li>` elements. */
export function InfoList({ children }: { children: ReactNode }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed marker:text-teal">
      {children}
    </ul>
  );
}

/** Running text inside a section, kept to a readable line length. */
export function InfoText({ children }: { children: ReactNode }) {
  return <div className="flex max-w-[70ch] flex-col gap-3 text-sm leading-relaxed">{children}</div>;
}
