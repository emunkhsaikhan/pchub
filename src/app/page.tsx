import { CategoryTile } from "@/components/home/category-tile";
import { HeroCarousel, type HeroSlide } from "@/components/home/hero-carousel";
import { PcBuilderPromo } from "@/components/home/pc-builder-promo";
import { ReadyPcCard } from "@/components/home/ready-pc-card";
import { SectionHeading } from "@/components/home/section-heading";
import { ProductCard } from "@/components/product/product-card";
import { heroSlotCount, homeCategories } from "@/data/site";
import { categoryCount, discountPercent, getCategory, newestProducts, productsIn } from "@/lib/catalog";
import { products } from "@/data/catalog";
import { findPublicImage } from "@/lib/public-image";

/**
 * One slide per banner slot, from public/images/hero/1…N. A slot without a
 * photo shows its placeholder until the shop uploads one.
 */
function heroSlides(): HeroSlide[] {
  return Array.from({ length: heroSlotCount }, (_, i) => ({
    src: findPublicImage(`images/hero/${i + 1}`),
    alt: `Онцлох баннер ${i + 1}`,
  }));
}

export default function HomePage() {
  const onSale = products
    .filter((p) => discountPercent(p) != null && p.category !== "pc")
    .sort((a, b) => (discountPercent(b) ?? 0) - (discountPercent(a) ?? 0))
    .slice(0, 4);
  const readyPcs = productsIn("pc");

  return (
    <>
      <h1 className="sr-only">PCHUB — компьютер, тоглоомын хэрэгсэл</h1>

      <HeroCarousel slides={heroSlides()} />

      <div className="shell flex flex-col gap-10 pt-8 md:gap-12">
        <section className="flex flex-col gap-[18px]">
          <SectionHeading kicker="/категори" title="Ангиллаар хайх" href="/catalog" />
          {/* A swipeable row on phones, a grid from `sm` up. The extra padding
              keeps the tiles' shadows from being clipped by the scroller. */}
          <div className="-mx-4 -mb-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pt-1 pb-5 [scrollbar-width:none] sm:mx-0 sm:mb-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:p-0 md:gap-3.5 lg:grid-cols-5">
            {homeCategories.map((slug) => (
              <CategoryTile
                key={slug}
                slug={slug}
                name={getCategory(slug)?.name ?? slug}
                note={`${categoryCount(slug)} бараа`}
                image={findPublicImage(`images/categories/${slug}`)}
                className="max-sm:w-[42%] max-sm:shrink-0 max-sm:snap-start"
              />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-[18px]">
          <SectionHeading kicker="/шинэ_ирсэн" title="Шинэ бүтээгдэхүүн" href="/catalog?sort=new" />
          <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            {newestProducts(4).map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-[18px]">
          <SectionHeading kicker="/бэлэн_pc" title="Бэлэн компьютер" href="/catalog/pc" />
          <div className="grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
            {readyPcs.map((product) => (
              <ReadyPcCard key={product.slug} product={product} />
            ))}
          </div>
        </section>

        <PcBuilderPromo />

        {onSale.length > 0 && (
          <section className="flex flex-col gap-[18px]">
            <SectionHeading kicker="/хямдрал" title="Хямдралтай" href="/catalog?status=sale" />
            <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
              {onSale.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
