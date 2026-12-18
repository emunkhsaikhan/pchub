import { Breadcrumbs } from "@/components/catalog/catalog-page";
import { SectionHeading } from "@/components/home/section-heading";
import type { Product } from "@/data/catalog";
import { getCategory, searchIndex, similarProducts } from "@/lib/catalog";
import { BuyBox } from "./buy-box";
import { ProductMedia } from "./product-bits";
import { ProductCard } from "./product-card";
import { RecentlyViewed } from "./recently-viewed";

/** Product structured data, so search results can show price and stock. */
function productJsonLd(product: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    brand: { "@type": "Brand", name: product.brand },
    description: product.summary,
    ...(product.image ? { image: `https://pchub.mn${product.image}` } : {}),
    offers: {
      "@type": "Offer",
      priceCurrency: "MNT",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : product.preorder
            ? "https://schema.org/PreOrder"
            : "https://schema.org/OutOfStock",
      url: `https://pchub.mn/product/${product.slug}`,
    },
  };
}

export function ProductPage({ product }: { product: Product }) {
  const category = getCategory(product.category);
  const similar = similarProducts(product);

  return (
    <div className="shell flex flex-col gap-10 pt-6 md:gap-14 md:pt-8">
      <script
        type="application/ld+json"
        // Escapes "<" so the JSON cannot close the script tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd(product)).replace(/</g, "\\u003c"),
        }}
      />

      <div className="flex flex-col gap-5">
        <Breadcrumbs
          items={[
            { label: "Нүүр", href: "/" },
            { label: category?.name ?? "Ангилал", href: `/catalog/${product.category}` },
            { label: product.name },
          ]}
        />
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-8">
          <div className="glass rounded-[28px] p-2.5 md:rounded-[40px] md:p-3.5 lg:sticky lg:top-[7.5rem]">
            <div className="relative aspect-square overflow-hidden rounded-[20px] bg-glass md:rounded-[30px]">
              <ProductMedia
                image={product.image}
                glyph={product.category}
                sizes="(min-width: 64rem) 640px, 100vw"
                priority
                className={product.image ? "scale-[1.08]" : undefined}
                glyphClassName="size-28 md:size-40"
              />
            </div>
          </div>
          <BuyBox product={product} categoryName={category?.name ?? ""} />
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-8">
        {(product.highlights || product.parts) && (
          <section className="glass flex flex-col gap-4 rounded-[28px] p-5 md:rounded-[36px] md:p-7">
            <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
              {product.parts ? "Бүрэлдэхүүн" : "Онцлог"}
            </h2>
            {product.parts ? (
              <dl className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4 gap-y-2.5 font-mono text-[13px]">
                {product.parts.map(([slot, name]) => (
                  <div key={slot} className="contents">
                    <dt className="text-mute">{slot}</dt>
                    <dd>{name}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <ul className="flex flex-col gap-2.5 text-sm leading-relaxed">
                {product.highlights?.map((line) => (
                  <li key={line} className="flex gap-2.5">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-teal" />
                    {line}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section
          className={
            product.highlights || product.parts
              ? "glass flex flex-col gap-4 rounded-[28px] p-5 md:rounded-[36px] md:p-7"
              : "glass flex flex-col gap-4 rounded-[28px] p-5 md:rounded-[36px] md:p-7 lg:col-span-2"
          }
        >
          <h2 className="font-display text-xl font-bold tracking-[-0.02em]">Техник үзүүлэлт</h2>
          <dl className="flex flex-col">
            {[["Брэнд", product.brand] as const, ...product.specs].map(([label, value]) => (
              <div
                key={label}
                className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 border-b border-ink/8 py-3 text-sm last:border-0"
              >
                <dt className="text-mute">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {similar.length > 0 && (
        <section className="flex flex-col gap-[18px]">
          <SectionHeading kicker="/төстэй" title="Төстэй бараа" href={`/catalog/${product.category}`} />
          <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            {similar.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}

      <RecentlyViewed index={searchIndex()} current={product.slug} />
    </div>
  );
}

/** Stands in while a product page streams in; mirrors its layout. */
export function ProductSkeleton() {
  return (
    <div aria-hidden="true" className="shell flex flex-col gap-5 pt-6 md:pt-8">
      <div className="h-3 w-48 rounded-full bg-ink/8" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-8">
        <div className="glass aspect-square rounded-[28px] md:rounded-[40px]" />
        <div className="glass h-[34rem] rounded-[28px] md:rounded-[36px]" />
      </div>
    </div>
  );
}
