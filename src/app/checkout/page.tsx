import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CheckoutClient } from "@/components/shop/checkout-client";
import { fetchPublicSettings } from "@/lib/api";
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from "@/lib/auth-cookies";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const cookieStore = await cookies();
  const hasAuthCookie =
    cookieStore.has(ACCESS_COOKIE_NAME) || cookieStore.has(REFRESH_COOKIE_NAME);
  if (!hasAuthCookie) {
    redirect("/login?next=/checkout");
  }

  const publicSettings = await fetchPublicSettings();

  return (
    <div className="mx-auto max-w-[1320px] px-3 py-6 sm:px-5 sm:py-8">
      <div className="border-b border-border pb-4">
        <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
          Checkout
        </p>
        <h1 className="mt-1 text-2xl font-black tracking-tight uppercase sm:text-3xl">
          Complete Your Order
        </h1>
      </div>

      <div className="mt-6">
        <CheckoutClient publicSettings={publicSettings} />
      </div>
    </div>
  );
}
