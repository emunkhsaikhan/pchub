import Image from "next/image";
import Link from "next/link";
import { CategoryGlyph } from "@/components/icons";
import type { GlyphName } from "@/data/catalog";
import { cn } from "@/lib/cn";

/** A category as a photo tile. Falls back to the line icon when there is no photo. */
export function CategoryTile({
  slug,
  name,
  note,
  image,
  className,
}: {
  slug: GlyphName;
  name: string;
  note: string;
  image: string | null;
  className?: string;
}) {
  return (
    <Link
      href={`/catalog/${slug}`}
      className={cn(
        "glass lift flex flex-col rounded-[26px] p-2 text-ink md:rounded-[32px] md:p-2.5",
        className,
      )}
    >
      <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[18px] bg-glass md:rounded-[22px]">
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            sizes="(min-width: 64rem) 240px, (min-width: 40rem) 33vw, 50vw"
            className="lift-media scale-[1.1] object-cover"
          />
        ) : (
          <span className="lift-media grid size-[60px] place-items-center rounded-full bg-soft text-accent">
            <CategoryGlyph name={slug} size={30} />
          </span>
        )}
      </div>
      <div className="px-2.5 pt-3 pb-2 md:px-3 md:pt-3.5 md:pb-2.5">
        <div className="font-semibold">{name}</div>
        <div className="mt-1 font-mono text-xs text-mute">{note}</div>
      </div>
    </Link>
  );
}
