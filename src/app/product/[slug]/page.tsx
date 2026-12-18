import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductPage, ProductSkeleton } from "@/components/product/product-page";
import { products } from "@/data/catalog";
import { getProduct } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/product/[slug]">): Promise<Metadata> {
  const product = getProduct((await props.params).slug);
  if (!product) return {};
  const description = `${formatPrice(product.price)} · ${product.summary}`;
  return {
    title: `${product.name}`,
    description,
    openGraph: {
      title: product.name,
      description,
      images: product.image ? [product.image] : undefined,
    },
  };
}

function ProductRoute({ slug }: { slug: string }) {
  const product = getProduct(slug);
  if (!product) notFound();
  return <ProductPage product={product} />;
}

// Read inside Suspense, so all product links share one prefetched shell.
export default function Page(props: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      {props.params.then(({ slug }) => (
        <ProductRoute slug={slug} />
      ))}
    </Suspense>
  );
}
