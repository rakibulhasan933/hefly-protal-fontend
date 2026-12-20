import type { Metadata } from "next";
import { fetchPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Exchange & Returns",
  description: "7-day size exchange and return policy at Hefly.",
};

export default async function ReturnsPolicyPage() {
  const settings = await fetchPublicSettings();

  return (
    <div className="mx-auto max-w-4xl px-3 py-8 sm:px-5 sm:py-12 space-y-6">
      <div className="border-b border-border pb-4">
        <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
          Support
        </p>
        <h1 className="mt-1 text-3xl font-black tracking-tight uppercase">
          Exchange &amp; Returns Policy
        </h1>
      </div>

      <div className="border border-border bg-white p-6 sm:p-8 space-y-4 text-sm leading-relaxed">
        <h2 className="text-sm font-extrabold uppercase tracking-wider">
          7-Day Size Exchange
        </h2>
        <p>
          If your fit is not right, you can request a size exchange or return
          within 7 days of receiving your parcel. Items must be unworn,
          unwashed, and keep all original tags attached.
        </p>

        <h2 className="pt-2 text-sm font-extrabold uppercase tracking-wider">
          How to Request
        </h2>
        <p>
          Submit an exchange/return request from your customer account or call
          our support desk at <strong>{settings.shopContact.hotline}</strong>{" "}
          (9am–10pm daily).
        </p>
      </div>
    </div>
  );
}
