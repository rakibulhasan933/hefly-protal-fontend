import type { Metadata } from "next";
import { CartClient } from "@/components/shop/cart-client";
import { RecommendedProducts } from "@/components/shop/recommended-products";
import { fetchAiRecommendations, fetchPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Shopping Cart",
  robots: { index: false, follow: false },
};

export default async function CartPage() {
  const [publicSettings, aiRecs] = await Promise.all([
    fetchPublicSettings(),
    fetchAiRecommendations(undefined, 4),
  ]);

  return (
    <div className="mx-auto max-w-[1320px] px-3 py-6 sm:px-5 sm:py-8 space-y-12">
      <div>
        <div className="border-b border-border pb-4">
          <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
            Bag
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-tight uppercase sm:text-3xl">
            Your Shopping Cart
          </h1>
        </div>

        <div className="mt-6">
          <CartClient publicSettings={publicSettings} />
        </div>
      </div>

      <RecommendedProducts
        title="Recommended For You"
        initialItems={aiRecs.items}
        limit={4}
      />
    </div>
  );
}
