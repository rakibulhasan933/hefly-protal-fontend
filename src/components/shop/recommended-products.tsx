"use client";

import * as React from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { ProductCard } from "@/components/shop/product-card";
import { shopProxyFetch } from "@/lib/api";
import type {
  AiRecommendationsResponseDto,
  ProductCardDto,
} from "@/lib/contracts";

export function RecommendedProducts({
  title = "Recommended For You",
  productSlug,
  initialItems = [],
  limit = 4,
}: {
  title?: string;
  productSlug?: string;
  initialItems?: ProductCardDto[];
  limit?: number;
}) {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = React.useState<ProductCardDto[]>(initialItems);
  const userId = user?.id ?? null;

  React.useEffect(() => {
    if (authLoading) return;
    if (!userId && initialItems.length > 0) return;

    let active = true;
    const qs = new URLSearchParams();
    if (productSlug) qs.set("productSlug", productSlug);
    qs.set("limit", String(limit));

    shopProxyFetch<AiRecommendationsResponseDto>(
      `/ai/recommendations?${qs.toString()}`,
    )
      .then((res) => {
        if (active && Array.isArray(res.items) && res.items.length > 0) {
          setItems(res.items);
        }
      })
      .catch(() => null);

    return () => {
      active = false;
    };
  }, [authLoading, userId, productSlug, limit, initialItems.length]);

  if (items.length === 0) return null;

  return (
    <section>
      <div className="border-b border-border pb-3">
        <h2 className="text-xl font-black uppercase tracking-tight">
          {title}
        </h2>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {items.map((item) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    </section>
  );
}
