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
    <div className="mx-auto max-w-[1320px] space-y-16 px-3 pt-8 pb-16 sm:px-5 sm:pt-12">
      <div>
        <h1 className="mb-8 text-3xl font-black tracking-tight sm:text-5xl">
          Your cart
        </h1>
        <CartClient publicSettings={publicSettings} />
      </div>
      <RecommendedProducts initialItems={aiRecs.items} limit={4} />
    </div>
  );
}
