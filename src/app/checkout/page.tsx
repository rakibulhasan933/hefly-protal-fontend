import type { Metadata } from "next";
import { CheckoutClient } from "@/components/shop/checkout-client";
import { fetchPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const publicSettings = await fetchPublicSettings();

  return (
    <div className="mx-auto max-w-[1200px] px-3 pt-8 pb-16 sm:px-5 sm:pt-12">
      <header className="mb-8 border-b-2 border-black pb-5">
        <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
          Checkout
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">No account needed.</p>
      </header>
      <CheckoutClient publicSettings={publicSettings} />
    </div>
  );
}
