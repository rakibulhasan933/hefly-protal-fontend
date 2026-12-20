import type { Metadata } from "next";
import { fetchPublicSettings } from "@/lib/api";
import { formatBdtPaisa } from "@/lib/contracts";

export const metadata: Metadata = {
  title: "Delivery Policy",
  description: "Nationwide delivery charges and timelines across Bangladesh.",
};

export default async function DeliveryPolicyPage() {
  const settings = await fetchPublicSettings();

  return (
    <div className="mx-auto max-w-4xl px-3 py-8 sm:px-5 sm:py-12 space-y-6">
      <div className="border-b border-border pb-4">
        <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
          Shipping
        </p>
        <h1 className="mt-1 text-3xl font-black tracking-tight uppercase">
          Delivery Policy
        </h1>
      </div>

      <div className="border border-border bg-white p-6 sm:p-8 space-y-5 text-sm leading-relaxed">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="border border-border bg-background/50 p-4">
            <h2 className="text-xs font-extrabold uppercase tracking-wider">
              Inside Dhaka
            </h2>
            <p className="mt-2 text-xl font-black tabular-nums">
              {formatBdtPaisa(settings.deliveryCharges.insideDhakaPaisa)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Estimated 24–48 hours after phone confirmation.
            </p>
          </div>
          <div className="border border-border bg-background/50 p-4">
            <h2 className="text-xs font-extrabold uppercase tracking-wider">
              Outside Dhaka
            </h2>
            <p className="mt-2 text-xl font-black tabular-nums">
              {formatBdtPaisa(settings.deliveryCharges.outsideDhakaPaisa)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Estimated 3–5 business days via courier.
            </p>
          </div>
        </div>

        {settings.deliveryCharges.freeDeliveryThresholdPaisa && (
          <p className="font-semibold">
            Free nationwide delivery applies automatically on orders over{" "}
            {formatBdtPaisa(settings.deliveryCharges.freeDeliveryThresholdPaisa)}.
          </p>
        )}

        <p>
          Cash on Delivery orders may require a quick verification call from{" "}
          <strong>{settings.shopContact.hotline}</strong> before dispatch.
        </p>
      </div>
    </div>
  );
}
