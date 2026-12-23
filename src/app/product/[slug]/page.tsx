import { Suspense, ViewTransition } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RecommendedProducts } from "@/components/shop/recommended-products";
import { ProductDetailClient } from "@/components/shop/product-detail-client";
import {
  fetchAiRecommendations,
  fetchProductBySlug,
  fetchProductReviews,
  fetchPublicProducts,
  fetchPublicSettings,
} from "@/lib/api";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: product.seoTitle || product.name,
    description:
      product.seoDescription ||
      product.description ||
      `${product.name} — available at Hefly with Cash on Delivery.`,
    openGraph: {
      title: product.seoTitle || product.name,
      description: product.seoDescription || product.description || undefined,
      images: product.images[0]?.url ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

async function ProductRecommendationsSection({
  productId,
  productSlug,
  categorySlug,
}: {
  productId: string;
  productSlug: string;
  categorySlug?: string;
}) {
  const [aiRecs, relatedData] = await Promise.all([
    fetchAiRecommendations(productSlug, 4),
    fetchPublicProducts({
      category: categorySlug,
      limit: 5,
    }),
  ]);

  const related = relatedData.items
    .filter((p) => p.id !== productId)
    .slice(0, 4);
  const recommendedItems = aiRecs.items.length > 0 ? aiRecs.items : related;

  return (
    <RecommendedProducts
      title="Recommended For You"
      productSlug={productSlug}
      initialItems={recommendedItems}
      limit={4}
    />
  );
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, reviews, publicSettings] = await Promise.all([
    fetchProductBySlug(slug),
    fetchProductReviews(slug, 1, 6),
    fetchPublicSettings(),
  ]);
  if (!product) {
    notFound();
  }

  const inStockAny = product.variants.some((v) => v.stockQty > 0);
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((i) => i.url),
    offers: {
      "@type": "Offer",
      priceCurrency: "BDT",
      price: Math.round(product.basePrice / 100),
      availability: inStockAny
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
    ...(product.ratingSummary.count > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.ratingSummary.average,
            reviewCount: product.ratingSummary.count,
          },
        }
      : {}),
  };

  return (
    <ViewTransition enter="vt-fade-in" default="none">
      <div className="mx-auto max-w-[1320px] px-3 py-6 sm:px-5 sm:py-8 space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:underline">
              Home
            </Link>
          </li>
          <li>/</li>
          <li>
            <Link href="/shop" className="hover:underline">
              Shop
            </Link>
          </li>
          {product.category && (
            <>
              <li>/</li>
              <li>
                <Link
                  href={`/shop?category=${encodeURIComponent(product.category.slug)}`}
                  className="hover:underline"
                >
                  {product.category.name}
                </Link>
              </li>
            </>
          )}
          <li>/</li>
          <li className="font-semibold text-foreground">{product.name}</li>
        </ol>
      </nav>

      <ProductDetailClient
        product={product}
        initialReviews={reviews}
        publicSettings={publicSettings}
      />

      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-7 w-48 animate-pulse bg-white" />
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[4/5] animate-pulse border border-border bg-white"
                />
              ))}
            </div>
          </div>
        }
      >
        <ProductRecommendationsSection
          productId={product.id}
          productSlug={product.slug}
          categorySlug={product.category?.slug}
        />
      </Suspense>
    </div>
    </ViewTransition>
  );
}
