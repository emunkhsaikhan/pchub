import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogPage, CatalogSkeleton } from "@/components/catalog/catalog-page";
import { categories } from "@/data/catalog";
import { getCategory } from "@/lib/catalog";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata(props: PageProps<"/catalog/[category]">): Promise<Metadata> {
  const category = getCategory((await props.params).category);
  return category
    ? { title: `${category.name}`, description: `${category.name}: үнэ, үлдэгдэл, үзүүлэлт.` }
    : {};
}

function CategoryRoute({ slug }: { slug: string }) {
  const category = getCategory(slug);
  if (!category) notFound();
  return <CatalogPage category={category} />;
}

// The category comes from the address, so it is read inside Suspense: every
// category link can then share one prefetched shell (instant navigation).
export default function Page(props: PageProps<"/catalog/[category]">) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      {props.params.then(({ category }) => (
        <CategoryRoute slug={category} />
      ))}
    </Suspense>
  );
}
