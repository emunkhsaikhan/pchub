import Link from "next/link";
import { AlertIcon, CheckIcon } from "@/components/icons";
import { builderRows } from "@/data/site";
import { cn } from "@/lib/cn";

/** Promo for the PC builder, with a sample compatibility check on the right. */
export function PcBuilderPromo() {
  return (
    <section className="glass relative flex flex-wrap items-center justify-between gap-8 overflow-hidden rounded-[32px] p-6 md:rounded-[44px] md:p-11">
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3.5">
        <div className="font-mono text-xs text-mute">&gt; pc_builder --start</div>
        <h2 className="font-display text-[30px] leading-[1.1] font-bold tracking-[-0.02em] md:text-[38px]">
          Өөрийн PC-гээ угсар
        </h2>
        <p className="max-w-[480px] leading-[1.6] text-mute">
          CPU, motherboard, RAM, GPU, PSU, кейсээ сонго. Тохирохгүй эд ангийг систем өөрөө
          анхааруулна.
        </p>
        <Link
          href="/build"
          className="press mt-1.5 inline-flex h-[54px] items-center self-start rounded-full bg-btn px-[26px] font-semibold text-btn-ink"
        >
          Угсралт эхлэх
        </Link>
      </div>

      <ul className="flex min-w-0 flex-[1_1_360px] flex-col gap-2.5 font-mono text-[13px]">
        {builderRows.map((row) => (
          <li
            key={row.part}
            className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] glass-inset items-center gap-3 rounded-full py-3 pr-3 pl-5"
          >
            <span className="text-mute">{row.part}</span>
            <span className="truncate text-center">{row.value}</span>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1",
                row.status === "ok" ? "bg-teal-soft" : "bg-soft text-accent",
              )}
            >
              {row.status === "ok" ? (
                <CheckIcon size={13} strokeWidth={2.6} />
              ) : (
                <AlertIcon size={13} strokeWidth={2.6} />
              )}
              {row.note}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
