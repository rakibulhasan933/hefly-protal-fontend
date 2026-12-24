"use client";

import * as React from "react";
import { ProductCard } from "@/components/shop/product-card";
import { shopProxyFetch } from "@/lib/api";
import type {
  AiRecommendationsResponseDto,
  ProductCardDto,
} from "@/lib/contracts";

export function RecommendedProducts({
  title = "You may also like",
  productSlug,
  initialItems = [],
  limit = 4,
}: {
  title?: string;
  productSlug?: string;
  initialItems?: ProductCardDto[];
  limit?: number;
}) {
  const [fetched, setFetched] = React.useState<ProductCardDto[]>([]);
  const items = initialItems.length > 0 ? initialItems : fetched;

  React.useEffect(() => {
    if (initialItems.length > 0) return;

    let active = true;
    const qs = new URLSearchParams();
    if (productSlug) qs.set("productSlug", productSlug);
    qs.set("limit", String(limit));

    shopProxyFetch<AiRecommendationsResponseDto>(
      `/ai/recommendations?${qs.toString()}`,
    )
      .then((res) => {
        if (active && Array.isArray(res.items)) setFetched(res.items);
      })
      .catch(() => null);

    return () => {
      active = false;
    };
  }, [productSlug, limit, initialItems.length]);

  if (items.length === 0) return null;

  return (
    <section className="border-t border-black/15 pt-10">
      <h2 className="mb-6 text-2xl font-black tracking-tight sm:text-3xl">
        {title}
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {items.map((item) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    </section>
  );
}
